# UQCS Hackathon — YT-Storage

Store any file as a lossless YouTube video and restore it later. Wraps
[PulseBeat02/yt-media-storage](https://github.com/PulseBeat02/yt-media-storage)
(C++ core: FFV1 codec + Wirehair fountain codes + libsodium crypto) behind a
small Python Tkinter GUI with automatic YouTube upload/download.

## Quick start

```bash
# 1. Install Python deps
pip install -r UQCSHackathon/requirements.txt

# 2. Build the C++ core once (macOS/Homebrew shown)
brew install cmake libomp ffmpeg libsodium
git clone https://github.com/PulseBeat02/yt-media-storage.git /tmp/yt-media-storage
cmake -S /tmp/yt-media-storage -B /tmp/yt-media-storage/build -DBUILD_GUI=OFF
cmake --build /tmp/yt-media-storage/build
cp /tmp/yt-media-storage/build/media_storage UQCSHackathon/bin/

# 3. Google OAuth (5 min) — see UQCSHackathon/SETUP.md
#    Save your OAuth client as UQCSHackathon/client_secret.json

# 4. Run
python3 UQCSHackathon/app.py
```

## Files

- `UQCSHackathon/app.py` — one-button GUI (Encode + Upload / Download + Decode).
- `UQCSHackathon/wrapper.py` — plain wrapper without YouTube (local encode/decode).
- `UQCSHackathon/prototype.py` — pure-Python reference implementation (no C++).
- `UQCSHackathon/bin/media_storage` — compiled C++ binary (not committed; build locally).
- `UQCSHackathon/SETUP.md` — Google Cloud Console step-by-step.

## Secrets — do NOT commit

`client_secret.json`, `token.json`, and anything ending in `.env` are all in
`.gitignore`. Do not add them manually.
