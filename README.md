# Aloka

See [Official exam and counselling rules](docs/official-admissions.md) for exact coverage and limitations.

**Speak your question. See your next step.**

Aloka is a voice-first admissions guide for students in Tier 2, Tier 3 and rural India who may not have a counsellor on call. Ask about college admissions, entrance exams, and education funding in Telugu, Hindi or English. Guided exam and MCA routes ask for the facts that change the next step. New sessions ask about the student’s stage and goal first. Campus-specific MBA guidance starts only when the student names or confirms a campus. You can say “Next student” to clear the previous profile and transcript.

## Record without Docker

See [the voice design notes](docs/voice-design.md) and [the latest voice upgrade notes](docs/voice-exam-upgrade.md) for the local voice pipeline, evidence and limitations.

Open the [hosted Aloka app](https://nikhil-killer.github.io/aloka-build-for-bharat/) in Chrome, allow the microphone, and follow the Telugu script below. It runs speech recognition on the device and plays original Aloka replies rendered at build time. Choose a language while you set up, then allow microphone access and ask a question. A two-second pause ends a turn; tap again to finish sooner. Turn on **Hands-free** to restart the mic after each reply, then turn it off to stop. The app listens only in an active session and stops when the tab is hidden. The first use downloads about 100 MB for English or 220 MB for Hindi/Telugu of model/runtime files from the app’s own origin. Load one practice question before recording. The two-second pause is an end-of-turn target, not a first-download or all-device guarantee. If permission is blocked, allow microphone access for the site in Chrome’s site settings. Typed interaction works without loading the speech model.

Submit the public **GitHub repository** in Scaler’s repository field. Use the hosted HTTPS link only in the optional live link field. Do not submit localhost as a public URL.

## Run from a fresh clone

Prerequisite: Docker Desktop or Docker Engine with the Compose plugin. First build needs internet access to pull Node and download the open neural voice models. The final image includes the local recognition engine and generated audio, but not the synthesis packages or their model weights. Once built, the Docker version needs no external service to recognize speech or play covered replies.

```sh
docker compose up
```

Open **http://localhost:8080** on the same computer. No `.env`, account, API key, or database is required. Docker publishes port 8080. If another app already uses it, set `ALOKA_PORT` to 8081 and open localhost:8081 instead. Use a current Chrome or Edge with microphone access. A plain HTTP LAN address is not a microphone-capable substitute for localhost; if deploying elsewhere, use HTTPS. Stop with **Ctrl+C** or run `docker compose down`.

For development without Docker, use Node.js 22+ and run `npm start`. For voice outside Docker, install curl and tar plus `onnxruntime numpy huggingface_hub==0.36.0` into a Python virtual environment and run `node scripts/build-pages.mjs public assets` with that environment active. `npm test` runs the decision tests without dependencies. No configuration is required; `PORT` is optional outside Docker. `.env.example` documents both optional settings; there are no credentials.

## Admissions conversations
- **JEE Main:** ask a targeted question about exam eligibility, registration documents, or counselling. Aloka separates eligibility to take the exam from admission to a college. It links the relevant official bulletin rather than applying the same criteria everywhere.
- **MCA:** choose NIMCET or a state/university route. Aloka asks about degree, mathematics and marks when the route needs them; it does not treat a year without a published notice as eligible.
- **JEE Advanced:** IIT exam guidance is distinct from JEE Main, and the applicable registration/admission criteria can be different.

## Two short recording routes

### Osmania Day MBA: a missing certificate

1. Telugu: **బీటెక్ అయిపోయింది. ఎంబీఏకి ఎలా అప్లై చేయాలి?** Or Hindi: **मेरा बीटेक हो गया है। एमबीए के लिए कैसे अप्लाई करूँ?**
2. Say **Osmania University, 2026** in either language. Switch languages here if showing continuity.
3. Telugu: **నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు. అయినా అప్లై చేయొచ్చా?** Or Hindi: **मेरी डिग्री अभी नहीं आई है। क्या मैं फिर भी अप्लाई कर सकता हूँ?**

Aloka points to Osmania’s admissions office and does not claim that a provisional or late certificate is accepted for the 2026 Day MBA. A separate evening programme's rule is not applied here.

### NIT Warangal: marks correction and confirmed certificate rule

Tap **Telugu** or **Hindi**; switching does not restart the conversation. The interface remains English. Tap **Tap to speak**, allow the mic and speak one reply at a time. Confirm or correct the editable transcript when Aloka asks you to review a number or score; otherwise it replies automatically. Do not read the example cards as if they were microphone input.

1. **నేను బీటెక్ పూర్తి చేశాను. వరంగల్ ఎన్ ఐ టీ లో ఎంబీఏ చేయాలి.**
2. **జనరల్.**
3. **యాభై తొమ్మిది శాతం.** (59%)
4. **క్యాట్ స్కోరు ఉంది.**
5. **నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు.**
6. When the read-back asks for confirmation: **కాదు, అరవై తొమ్మిది శాతం.** (Correct it to 69%.)
7. **అవును.** Aloka shows why 69% passes the archived 60% marks check, what to do about the missing certificate, and the official verification source.

Open the document source on-screen and show the next-step card. If microphone access is blocked, check the site permission and input device before recording. Text and example buttons do not count as a microphone demonstration. Use **Play Aloka’s reply** to replay the last response. Headphones help keep the mic from hearing the previous reply.

## Coverage and official sources

- College lookup includes all 138 [JoSAA 2026 participating institutes](https://josaa.nic.in/), as an archived directory rather than proof of future participation or eligibility. For named entries outside the snapshot, use the [AISHE directory](https://dashboard.aishe.gov.in/) or the applicable regulator.
- Entrance and funding cards cover central and state routes, including [JEE Main](https://jeemain.nta.nic.in/), [JoSAA](https://josaa.nic.in/), [TG EAPCET counselling](https://tgeapcet.nic.in/), [NSP](https://scholarships.gov.in/), and [Telangana ePASS](https://telanganaepass.cgg.gov.in/). Recognized questions get a summary and official links. Unsupported details are routed to the authority, not guessed.
- The database is a curated source directory, not a live national cutoff, deadline or fee database. Always check the linked notice for the requested intake.

### Guided historical eligibility workflows

- NIT Warangal MBA, historical 2026 example. The [official MBA page](https://beta.nitw.ac.in/admissions/mba/) gives academic requirements and accepted exams. The [2026 verification notice](https://admissions.nitw.ac.in/postcontent/81ea1d9c405c40d7903a67c29c89f467) lists the degree or provisional pass certificate. Selection is separate.
- Osmania Day MBA, historical 2026 example. [TG ICET counselling](https://tgicet.nic.in/default.aspx) and [Osmania admissions](https://admissions.osmania.ac.in/Home.aspx) are linked separately. Aloka does not infer the Day MBA certificate alternative from the evening programme.
- The guide is deliberately bounded. A future intake or unsupported programme stays unverified. No applications, payments, seat predictions, degree-to-percentage conversions, or submissions are performed.

## How it works

1. An AudioWorklet captures mono audio without playing it back, with MediaRecorder as a fallback. The decoder starts during the pause, discards previews when speech resumes, and answers after about two seconds of silence. The selected model warms while you read the page, unless the browser is in data-saving mode. A Web Worker runs AI4Bharat IndicConformer for Hindi/Telugu and Moonshine Base for English, with Whisper Base as a local fallback, using WebAssembly from same-origin assets, not from the browser speech service. Most turns are sent automatically; numbers and eligibility checkpoints go to the editable composer for review.
2. A multilingual parser collects programme, intake, degree, category, aggregate, exam and certificate status. Corrections invalidate the prior confirmation. The rules are structured and deterministic, not guessed by a language model.
3. The response uses an original, pre-rendered neural voice in the chosen language. Exact spoken marks are pre-rendered for the supported demo values; other cases still get a truthful spoken eligibility summary and the exact result in the English card. The output is available in text in all cases. Google Chrome with the mic enabled is the tested browser. Recognition can still miss numbers and proper names. Aloka proposes likely colleges for confirmation instead of silently selecting one.
4. The result card links the original documents and can be copied without carrying the conversation. There is no login, analytics, database, or conversation logging; reload or Clear Session removes in-page state. Microphone audio stays on-device. The neural audio is synthesized during the build and contains no microphone input.

The clean-clone workflow builds the container and verifies decision logic, browser flow, and generated audio. A browser mic fixture feeds a known WAV through the real MediaRecorder and recognition path; it is not a test of your physical microphone.

## Voice credits

Original Aloka copy is voiced using Sulabh Katiyar’s [Indic Tiny TTS Telugu](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-telugu) and [Indian English](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-english) models, and [Supertone Supertonic 3](https://huggingface.co/supertone-oss-archive/supertonic-3) for Hindi (OpenRAIL-M model license). See their model cards and component licences (including CC BY 4.0 acoustic models); Telugu voice data comes from [AI4Bharat Rasa](https://huggingface.co/datasets/ai4bharat/Rasa). For tone and code-switching, the script took cues from admissions conversations such as this [English–Telugu Telangana MBA reporting video](https://www.youtube.com/watch?v=AL38Q_h5qUE). Also see [V6 Telangana casual conversation](https://www.youtube.com/watch?v=CKe3bK09YOA), [ETV Telangana ICET context](https://www.youtube.com/watch?v=oe0rT2JPueY), [Hindi student counselling](https://www.youtube.com/watch?v=ST9KRhBDvac), and [Hindi admissions walkthrough](https://www.youtube.com/watch?v=6M0R_zR2vNA). No clip or speaker identity from these references is used.

English speech recognition uses [Moonshine Base ONNX](https://huggingface.co/onnx-community/moonshine-base-ONNX) with [Whisper Base ONNX](https://huggingface.co/onnx-community/whisper-base) as a fallback, using [Transformers.js](https://github.com/huggingface/transformers.js) and [ONNX Runtime](https://github.com/microsoft/onnxruntime). No speech-service account or key is required.
Hindi and Telugu recognition use [AI4Bharat IndicConformer browser-compatible weights](https://huggingface.co/parismitaglobalsolutions/indicconformer-sherpa-onnx) (MIT); its audio feature preparation follows the published [NeMo preprocessing design in onnx-asr](https://github.com/istupakov/onnx-asr/blob/main/preprocessors/nemo.py).
