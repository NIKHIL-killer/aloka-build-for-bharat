# How Aloka hears and answers

Aloka is a focused, on-device admissions guide. Its microphone audio stays in the browser. The app does not need an account, API key, or a speech server.

## Public reference: ChatGPT Voice

[OpenAI's ChatGPT Voice documentation](https://help.openai.com/en/articles/20001274-chatgpt-voice) describes distinct modes. Live is designed for back-and-forth audio and can listen while speaking; Standard first transcribes a turn. The public developer path for a comparable cloud voice application is [Realtime speech-to-speech](https://developers.openai.com/api/docs/guides/audio) over [WebRTC](https://developers.openai.com/api/docs/guides/voice-webrtc?voice-api=realtime), with [turn detection](https://developers.openai.com/api/docs/guides/realtime-vad), tools and interruption handling. For a standalone text transcript, [OpenAI's transcription guidance](https://developers.openai.com/api/docs/guides/transcription) discusses supplying relevant keywords and language context and testing names, numbers, noise and code-switching. Those are public building blocks, not a complete specification of the ChatGPT application's implementation.

## This implementation

1. **Capture.** A Web Audio AudioWorklet collects short mono frames. Voice activity detection starts decoding during a pause and commits the turn after two seconds of silence. Current input stops during playback; hands-free mode reopens it after the reply. This is not full-duplex Live.
2. **Recognize.** A Web Worker uses IndicConformer for Hindi and Telugu, or multilingual Whisper Base for English with ONNX Runtime Web. For Whisper, a confirmed college or active subject can lightly nudge a continuation of a name the decoder has already begun to hear. It cannot insert a college's first token. The same college-resolution layer checks the text produced by all three languages.
3. **Resolve.** The college lexicon is tied to official institute IDs and campus names. An exact name can switch scope. A nearby sound is a question, never a substitution: for example, “ID warrant” triggers confirmation of NIT Warangal. An unclear replacement cannot reuse an old college's admissions rules. The visible dialogue keeps the words actually heard.
4. **Answer.** Once a college is identified, the route uses a course- and year-specific rule or offers the exact institute's source. Many institutes in the directory have only general information. For an unverified programme, the app does not substitute another campus's requirements.
5. **Speak.** The build pre-renders replies locally: Indian-English Indic Tiny TTS with expanded initials, Hindi Supertonic 3 with Hindi spellings and pronunciation expansions, and the existing Telugu Indic Tiny TTS voice. Build-time rendering makes spoken replies available without a synthesis service or an extra model download on the learner's device. Audio is synthetic and original to Aloka; it is not any ChatGPT voice.

The version above intentionally keeps the public hackathon build keyless. Adding a separately configured Realtime service for a later edition would require a backend that issues short-lived browser credentials, a server-only API key, user notice and consent for sending microphone audio to a provider, and a testing and cost budget. Never place an API key in a public repository or a browser bundle.

## Rehearsal

Say “I finished B.Tech and want to apply for an MBA at NIT Warangal.” If asked to confirm, say “Yes” or name the correct college. Then say “What about MBA at NIT Delhi?” The guide must switch its visible college and must not keep Warangal's requirements. Test on the recording laptop with the real microphone and the chosen voice and language; fixture audio cannot certify every speaker, accent or room.
