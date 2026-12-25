# Riders to the Sea: bilingual audiobook (PWA)

A Progressive Web App for listening to *Riders to the Sea* by J. M. Synge with English + Bengali text, sound effects, and TTS.

## How to use

1. Open the app (GitHub Pages, Netlify, Vercel, or local `python3 -m http.server`).
2. The app will automatically load `script.md` if present.
3. If the script is missing or empty, use the file picker to select a Markdown script.
4. Choose language mode (Both / English only / বাংলা only), page, and speed.
5. Press **Play**. Sound effects play automatically when SFX/MUSIC cues appear.

## Bengali voice (Android)
Settings → Text-to-speech → Google → install **Bengali (India)**.

iOS uses the system Bengali voice if available.

## Files
- `index.html`, `app.js`, `parser.js`, `sfx.js`, `style.css`, `sw.js`, `manifest.json`
- `script.md` – the bilingual script with page markers and SFX cues (partial in repo; full version available from the conversation artifacts)
- Icons: add `icon-192.png` and `icon-512.png` for install prompt.

## Optional recordings
Place MP3s at `audio/en/<page>-<line>.mp3` and `audio/bn/<page>-<line>.mp3` to use your own voice instead of TTS.

After changing `script.md`, clear site data if the old version was cached.
