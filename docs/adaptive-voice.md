# Adaptive voice and student intake

Aloka starts without a default college, exam, or student profile. Class 12,
diploma and bachelor’s are different starting points. A school student can
say their subjects and intended course; for undergraduate engineering, a
state answer can route to that state's official exam. A named examination,
scheme or college can bypass intake. “Next student” clears the previous
profile, transcript and admissions context. The English UI and the student-selected
English, Hindi or Telugu reply language are independent.

Campus-specific rules follow a named or confirmed campus only. New
questions leave stale cards; short follow-ups such as “What documents?”
can keep the active topic. A city alone is not a campus. Unverified
queries get a clarification or an official-source path, not fabricated
thresholds, deadlines or a borrowed checklist. This is a broad admissions
guide over a curated source catalog, not an unrestricted chatbot.

## GitHub projects reviewed

| Project | Fit for Aloka |
| --- | --- |
| [Silero VAD](https://github.com/snakers4/silero-vad/tree/v6.2.1) and [browser VAD reference](https://github.com/ricky0123/vad) | Adopt a pinned MIT-licensed Silero model, using Aloka's existing same-origin ONNX runtime and local AudioWorklet. Its recurrent worker runs separately from transcription. A pause starts early recognition, and a subsequent voiced frame invalidates that preview. There is a local energy fallback if the detector cannot start or keep up. |
| [LiveKit Agents](https://github.com/livekit/agents) and [Agent Skills](https://github.com/livekit/agent-skills) | Reviewed a realtime architecture and applied the pinned testing/debugging skills' layered transcript and browser-audio approach. LiveKit is not an app dependency. |
| [OpenAI Realtime Console](https://github.com/openai/openai-realtime-console) | A reference voice app, not a clone of ChatGPT Voice. Its example expects an API key and environment file, so it does not replace the submission build. |
| [Pipecat](https://github.com/pipecat-ai/pipecat) | Useful for a future server-managed realtime pipeline. We did not make a new server, account, audio upload or hosted AI provider mandatory for this build. |
| [AI4Bharat IndicConformer](https://github.com/AI4Bharat/IndicConformerASR) | Keep local Hindi/Telugu recognition and English Whisper rather than replacing the known local models with an unmeasured remote system. |

Silero model weights and license are downloaded at build time from the
pinned upstream commit and verified by SHA-256. The dependency is not
original hackathon code. We did not import a voice-agent replica or claim to
reproduce ChatGPT Voice. A lightweight gain adjustment applies only to
already-captured quiet speech, and no previous campus is injected as a
recognition hint. Neither change implies a word-error rate improvement
across accents without a representative recording set. If an ambiguous study-stage phrase resembles Class 12, Aloka confirms rather than changing the profile. Other unmatched mic turns offer a spoken retry and editable transcript.

The app speaks authored English, Hindi and Telugu turn responses using
the existing generated voices. A device-local voice in the selected language
is used only when a complete generated response cannot be played. Text
stays available when a suitable device voice isn't installed. The browser
and build verification use scripted turns, synthetic WAV files passed through
Chromium’s microphone path, and endpoint tests with speech/noise frames.
These tests do not measure every real microphone, accent, or network.
