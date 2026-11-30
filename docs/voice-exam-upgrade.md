# Exam voice update

- The English mic uses [Moonshine Base ONNX (MIT)](https://huggingface.co/onnx-community/moonshine-base-ONNX) locally. This model processes the captured audio length rather than padding the input to 30 seconds. The Docker and Pages build pins the model, checks its assets and includes the project's license. Whisper Base remains an on-device fallback if the new model fails or produces no usable words.
- Hindi and Telugu still use their language-specific IndicConformer packs. The browser now streams at most two parts at a time directly into the model buffer. That avoids an extra part-sized allocation before inference and overlaps the first download; it does not make the inference model itself smaller.
- A short list of observed pronunciation variants makes spelled exam names and category abbreviations searchable. The raw recognition result remains available for correction. Unclear numbers, categories and campus names must not be silently filled by the decoder.
- Pre-rendered answers pronounce exam labels and category codes in the selected language, with the official spelling unchanged on screen. This does not replicate an individual person's voice.

## Verification

In Chrome with a synthetic WAV entering through getUserMedia, the pinned English model started Aloka's spoken reply about 2.07 seconds after the last detected speech on two warm test turns. The same browser suite measured about 2.13 seconds for the Telugu fixture and 2.48 seconds for the Hindi fixture. Those figures include endpointing and start of playback; real devices and microphones vary.

In a separate on-device transcription benchmark with seven short synthetic Indian-English admissions questions, Moonshine took 0.31–0.50 seconds per clip, versus 3.33–3.85 seconds for Whisper Base. That benchmark measured model inference, not end-to-end conversation time or human word-error rate. Both models misheard some proper names, and quiet or code-switched input can still require the editable transcript. NIT Warangal soundalikes observed in the test ask the student to confirm rather than selecting the college silently.
