"""Render original Aloka replies with pinned, local neural voices."""
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import wave
import numpy as np
from huggingface_hub import snapshot_download

models = {
    "te": ("telugu", "fb552545f06d76d7b5d6365827b69c0bda465767"),
    "en": ("english", "eea5d4a578c0f18173825a037487cf9c47ed4247"),
}
acronyms = {
    # Retain the previously verified Telugu settings and spelling.
    "te": {"TG ICET": "టీ జీ ఐసెట్", "GMAT": "జీమ్యాట్", "CAT": "క్యాట్", "MAT": "మ్యాట్"},
    "hi": {
        "NIT Warangal": "एन आई टी वरंगल", "एनआईटी वारंगल": "एन आई टी वरंगल",
        "Osmania University": "उस्मानिया यूनिवर्सिटी", "TG ICET": "टी जी आईसेट",
        "AP EAPCET": "ए पी ई ए पी सेट", "TG EAPCET": "टी जी ई ए पी सेट",
        "NIMCET": "निमसेट", "GATE": "गेट", "NEET": "नीट", "JEE": "जे ई ई",
        "NIT": "एन आई टी", "IIT": "आई आई टी", "IIIT": "ट्रिपल आई टी",
        "MBA": "एम बी ए", "MCA": "एम सी ए", "B.Tech.": "बी टेक",
        "CUET": "सी यू ई टी", "NSP": "एन एस पी", "AICTE": "ए आई सी टी ई",
        "JoSAA": "जोसा", "GMAT": "जीमैट", "CAT": "कैट", "MAT": "मैट",
        "एनआईटी": "एन आई टी", "एमबीए": "एम बी ए", "एमसीए": "एम सी ए",
        "आईआईटी": "आई आई टी", "जेईई": "जे ई ई", "बीटेक": "बी टेक",
    },
    "en": {
        "TG EAPCET": "T G E A P CET", "AP EAPCET": "A P E A P CET",
        "TG ICET": "T G eye-set", "NIMCET": "nim-set", "JoSAA": "Jo-saa",
        "NIT": "N I T", "IIT": "I I T", "IIIT": "triple I T",
        "JEE": "J E E", "MBA": "M B A", "MCA": "M C A",
        "B.Tech.": "B Tech", "B.Tech": "B Tech", "B.E.": "B E",
        "AICTE": "A I C T E", "NSP": "N S P", "CUET": "C U E T",
        "UG": "U G", "PG": "P G", "CGPA": "C G P A",
    },
}

def spoken_text(lang, text):
    rules = acronyms.get(lang, {})
    for old in sorted(rules, key=len, reverse=True):
        # Don't consume surrounding sentence punctuation or expand a partial word.
        text = re.sub(r"(?<!\w)" + re.escape(old) + r"(?!\w)", rules[old], text)
    if lang in ("hi", "en"):
        text = text.replace(" · ", ". ").replace(" / ", ", ")
        text = re.sub(r"(?<=\d)%", " प्रतिशत" if lang == "hi" else " percent", text)
    return text

def clear_voice(wav, sample_rate):
    """Conservative headroom and tiny edge fades avoid clipping and abrupt joins."""
    samples = np.array(wav, dtype=np.float32, copy=True)
    peak = max(float(np.max(np.abs(samples))), 1e-4)
    samples *= min(1.6, 0.87 / peak)
    edge = min(int(sample_rate * 0.012), len(samples) // 2)
    if edge:
        fade = np.linspace(0.0, 1.0, edge, dtype=np.float32)
        samples[:edge] *= fade
        samples[-edge:] *= fade[::-1]
    return samples

def render_hindi(entries):
    # The Pages and Docker builders are disposable. Keep this build-only
    # dependency separate; no synthesis service or account is shipped.
    with tempfile.TemporaryDirectory(prefix="aloka-tts-") as dependencies:
        try:
            from supertonic import TTS
        except ModuleNotFoundError:
            subprocess.run([sys.executable, "-m", "pip", "install", "--disable-pip-version-check",
                            "--no-cache-dir", "--target", dependencies, "supertonic==1.3.1"], check=True)
            sys.path.insert(0, dependencies)
            from supertonic import TTS

        folder = snapshot_download(
            "supertone-oss-archive/supertonic-3",
            revision="aafc6e32416a594460b32413efc49d7fe4ce6d46",
            allow_patterns=["onnx/*", "voice_styles/M1.json", "LICENSE"],
            max_workers=5,
        )
        tts = TTS(model_dir=folder, auto_download=False, intra_op_num_threads=2, inter_op_num_threads=1)
        style = tts.get_voice_style(voice_name="M1")
        for text, path in entries:
            np.random.seed(7)
            encoded, duration = tts.synthesize(spoken_text("hi", text), voice_style=style, lang="hi",
                                               total_steps=7, speed=1.05, silence_duration=0.18)
            native_rate = 44100
            pcm = np.asarray(encoded).squeeze()[:int((float(duration[0]) + 0.10) * native_rate)]
            assert pcm.size > 2756 and np.isfinite(pcm).all(), f"Missing Hindi audio: {text}"
            target_rate = 24000
            indices = np.arange(int(pcm.size * target_rate / native_rate)) * native_rate / target_rate
            converted = np.interp(indices, np.arange(pcm.size), pcm)
            converted = clear_voice(converted, target_rate)
            with wave.open(str(path), "wb") as output:
                output.setparams((1, 2, target_rate, 0, "NONE", "not compressed"))
                output.writeframes((np.clip(converted, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"hi: {len(entries)} spoken replies (Supertonic 3)")

def render(lang, entries):
    if lang == "hi":
        return render_hindi(entries)
    name, revision = models[lang]
    folder = snapshot_download(
        "sulabhkatiyar/indic-tiny-tts-" + name,
        revision=revision, ignore_patterns=["*.safetensors", "samples/*", "*.png", "*.jpg"],
        max_workers=5,
    )
    sys.path.insert(0, folder)
    from indic_tiny_tts import TinyTTSOnnx
    tts = TinyTTSOnnx.from_pretrained(folder)
    for text, path in entries:
        # English uses the Indian-English male speaker; Hindi is voiced at a
        # slightly measured conversational rate. Telugu is unchanged.
        voice = "male" if lang == "en" else "female"
        speed = {"en": 0.98, "te": 1.02}[lang]
        wav = tts.synthesize(spoken_text(lang, text), voice=voice, speed=speed, seed=7)
        if lang != "te":
            wav = clear_voice(wav, 24000)
        assert len(wav) > 1500, f"Missing audio for {lang}: {text}"
        tts.save_wav(wav, Path(path))
    print(f"{lang}: {len(entries)} spoken replies")

if __name__ == "__main__":
    render(sys.argv[1], json.load(sys.stdin))
