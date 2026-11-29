# Aloka

**Speak your question. See your next step.**

Aloka is a voice-first admissions guide for students in Tier 2, Tier 3 and rural India who may not have a counsellor on call. This Build for Bharat prototype demonstrates one concrete workflow: explain an MBA route in Telugu, Hindi or English, catch a misheard answer, and produce an official-source checklist the student can take away.

## Record without Docker

Open the [hosted Aloka app](https://nikhil-killer.github.io/aloka-build-for-bharat/) in Chrome, allow the microphone, and follow the Telugu script below. The hosted app uses HTTPS and plays original Aloka replies rendered with neural speech at build time. It never uses prerecorded student input. If browser recognition fails, dictate into the editable field using Wispr Flow.

Submit the public **GitHub repository** in Scaler’s repository field. Use the hosted HTTPS link only in the optional live link field. Do not submit localhost as a public URL.

## Run from a fresh clone

Prerequisite: Docker Desktop or Docker Engine with the Compose plugin. First build needs internet access to pull Node and download the open neural voice models. The models and synthesis packages are discarded from the final image; it serves only the generated audio.

```sh
docker compose up
```

Open **http://localhost:8080** on the same computer. No `.env`, account, API key, or database is required. Docker publishes port 8080. If another app already uses it, set `ALOKA_PORT` to 8081 and open localhost:8081 instead. Use Chrome with the microphone allowed for browser speech recognition. A plain HTTP LAN address is not a microphone-capable substitute for localhost; if deploying elsewhere, use HTTPS. Stop with **Ctrl+C** or run `docker compose down`.

For development without Docker, use Node.js 22+ and run `npm start`. For spoken replies outside Docker, install `onnxruntime numpy huggingface_hub==0.36.0` into a Python virtual environment and run `node scripts/build-pages.mjs public assets` with that environment active. `npm test` runs the decision tests without dependencies. No configuration is required; `PORT` is optional outside Docker. `.env.example` documents both optional settings; there are no credentials.

## Two short recording routes

### Osmania Day MBA: a missing certificate

1. Telugu: **బీటెక్ అయిపోయింది. ఎంబీఏకి ఎలా అప్లై చేయాలి?** Or Hindi: **मेरा बीटेक हो गया है। एमबीए के लिए कैसे अप्लाई करूँ?**
2. Say **Osmania University, 2026** in either language. Switch languages here if showing continuity.
3. Telugu: **నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు. అయినా అప్లై చేయొచ్చా?** Or Hindi: **मेरी डिग्री अभी नहीं आई है। क्या मैं फिर भी अप्लाई कर सकता हूँ?**

Aloka points to Osmania’s admissions office and does not claim that a provisional or late certificate is accepted for the 2026 Day MBA. A separate evening programme's rule is not applied here.

### NIT Warangal: marks correction and confirmed certificate rule

Tap **Telugu** or **Hindi**; switching does not restart the conversation. The interface remains English. Tap **Tap to speak**, allow the mic and speak one reply at a time. Inspect the recognized text and tap **Send**. Do not read the example cards as if they were microphone input.

1. **నేను బీటెక్ పూర్తి చేశాను. వరంగల్ ఎన్ ఐ టీ లో ఎంబీఏ చేయాలి.**
2. **జనరల్.**
3. **యాభై తొమ్మిది శాతం.** (59%)
4. **క్యాట్ స్కోరు ఉంది.**
5. **నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు.**
6. When the read-back asks for confirmation: **కాదు, అరవై తొమ్మిది శాతం.** (Correct it to 69%.)
7. **అవును.** Aloka shows why 69% passes the archived 60% marks check, what to do about the missing certificate, and the official verification source.

Open the document source on-screen and show the next-step card. If Chrome recognition cannot connect, click the input and dictate with **Wispr Flow** using its configured shortcut. That is live voice input through Wispr rather than Aloka's in-browser mic; identify it accurately on the recording. Text and example buttons are accessibility and troubleshooting fallbacks, not replacements for the voice demo. Use **Play Aloka’s reply** to replay the last response. Headphones help keep the mic from hearing the previous reply.

## Verified scope, not a nationwide rules database

- NIT Warangal MBA, historical 2026 example. The [official MBA page](https://beta.nitw.ac.in/admissions/mba/) gives academic requirements and accepted exams. The [2026 verification notice](https://admissions.nitw.ac.in/postcontent/81ea1d9c405c40d7903a67c29c89f467) lists the degree or provisional pass certificate. Selection is separate.
- Osmania Day MBA, historical 2026 example. [TG ICET counselling](https://tgicet.nic.in/default.aspx) and [Osmania admissions](https://admissions.osmania.ac.in/Home.aspx) are linked separately. Aloka does not infer the Day MBA certificate alternative from the evening programme.
- The guide is deliberately bounded. A future intake or unsupported programme stays unverified. No applications, payments, seat predictions, degree-to-percentage conversions, or submissions are performed.

## How it works

1. A press-to-speak control uses the browser recognition API, then puts editable text in the composer. The user always submits the reviewed transcript.
2. A multilingual parser collects programme, intake, degree, category, aggregate, exam and certificate status. Corrections invalidate the prior confirmation. The rules are structured and deterministic, not guessed by a language model.
3. The response uses an original, pre-rendered neural voice in the chosen language. Exact spoken marks are pre-rendered for the supported demo values; other cases still get a truthful spoken eligibility summary and the exact result in the English card. The output is available in text in all cases. Chromium variants and networks differ in recognition support; Google Chrome with the mic enabled is the intended live-recording browser.
4. The result card links the original documents and can be copied without carrying the conversation. There is no login, analytics, database, or conversation logging; reload or Clear Session removes in-page state. Browser recognition may send speech to the browser provider. The neural audio is synthesized during the build and contains no microphone input.

The clean-clone workflow builds the container, checks the root route and verifies the Telugu audio response. It does not claim to test anyone’s microphone or spoken accent.

## Voice credits

Original Aloka copy is voiced using Sulabh Katiyar’s [Indic Tiny TTS Telugu](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-telugu), [Hindi](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi), and [Indian English](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-english) models. See their model cards and component licences (including CC BY 4.0 acoustic models); Telugu voice data comes from [AI4Bharat Rasa](https://huggingface.co/datasets/ai4bharat/Rasa). For tone and code-switching, the script took cues from admissions conversations such as this [English–Telugu Telangana MBA reporting video](https://www.youtube.com/watch?v=AL38Q_h5qUE). Also see [V6 Telangana casual conversation](https://www.youtube.com/watch?v=CKe3bK09YOA), [ETV Telangana ICET context](https://www.youtube.com/watch?v=oe0rT2JPueY), [Hindi student counselling](https://www.youtube.com/watch?v=ST9KRhBDvac), and [Hindi admissions walkthrough](https://www.youtube.com/watch?v=6M0R_zR2vNA). No clip or speaker identity from these references is used.
