# Optional offline voice

PlatePulse requests these static files only when someone uses the AI voice. The worker generates mono 24 kHz speech in the browser, in streaming chunks with sentence pauses, using either Satvik or Charvi. No speech service receives the restaurant records or the response text. Microphone recognition uses a separate browser feature.

- The compressed ONNX graphs, depth, voice and configuration files come from Oomni’s [Mithi Tiny](https://huggingface.co/Oomni/mithi-tiny/tree/b56ed156bbcbd059bc70985542c01c16ed1d06ef/onnx). The inference engine `engine.mjs` comes from the [Mithi demo](https://huggingface.co/spaces/Oomni/mithi-tiny-demo/tree/3638bcfb4a32ba0c0953e0fae7bfbfcb48b8c587). Both are distributed under [Apache 2.0](LICENSE). The demo UI and remote runtime are excluded.
- Oomni credits [Maya2-native](https://huggingface.co/maya-research/maya2-native), [Kokoro](https://github.com/hexgrad/kokoro), [IndicBERT](https://huggingface.co/ai4bharat/indic-bert), [Misaki](https://github.com/hexgrad/misaki) and [eSpeak NG](https://github.com/espeak-ng/espeak-ng).
- Microsoft [ONNX Runtime Web 1.20.1](https://github.com/microsoft/onnxruntime/tree/v1.20.1) supplies the two ort modules and the gzip-compressed ort-wasm-simd-threaded.wasm as `runtime.gz`. See the [MIT license](ort-license.txt). It runs single-threaded.
- PlatePulse supplies `download.mjs`, `voice.mjs` and `lexicon.json`. The dictionary contains pronunciation outputs generated offline with eSpeak NG for public response vocabulary and numbers, converted into Mithi token IDs. No restaurant files, recordings or eSpeak runtime are bundled.

Use the written figures as the reference. The compact dictionary can mispronounce or omit unfamiliar names, abbreviations, units and currency symbols. A failed download retries the individual file once. The voice is optional and can be stopped at any time. Browser storage eviction and app version updates may require another download.
