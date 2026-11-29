"""Render original Aloka dialogue with the open Indic Tiny TTS models."""
import json
from pathlib import Path
import re
import sys
from huggingface_hub import snapshot_download

models = {
    "te": ("telugu", "fb552545f06d76d7b5d6365827b69c0bda465767"),
    "hi": ("hindi", "e15ac436560eb24d115d47c0783f62f10a02d30a"),
    "en": ("english", "eea5d4a578c0f18173825a037487cf9c47ed4247"),
}
acronyms = {
    "te": {"TG ICET": "టీ జీ ఐసెట్", "GMAT": "జీమ్యాట్", "CAT": "క్యాట్", "MAT": "మ్యాట్"},
    "hi": {"TG ICET": "टी जी आईसेट", "GMAT": "जीमैट", "CAT": "कैट", "MAT": "मैट"},
}

def spoken_text(lang, text):
    for old, new in acronyms.get(lang, {}).items():
        text = re.sub(r"\b" + old + r"\b", new, text)
    return text

def render(lang, entries):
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
        wav = tts.synthesize(spoken_text(lang, text), voice="female", speed=1.02, seed=7)
        assert len(wav) > 1500, f"Missing audio for {lang}: {text}"
        tts.save_wav(wav, Path(path))
    print(f"{lang}: {len(entries)} spoken replies")

if __name__ == "__main__":
    render(sys.argv[1], json.load(sys.stdin))
