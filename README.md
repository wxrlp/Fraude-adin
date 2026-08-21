# UQCS Hackathon — YT-Storage

Store arbitrary files as YouTube videos and get them back byte-identical.
The C++ core encodes any file as a **lossless FFV1/MKV video** with
fountain-code redundancy; a small Python GUI drives it and handles YouTube
upload/download automatically via OAuth.

> **Concept**: file bytes → packets w/ CRC + Wirehair FEC → FFV1 frames → MKV
> → YouTube (unlisted) → yt-dlp → decode → original file. SHA256 verified.

---

## Table of contents

1. [Repository layout](#repository-layout)
2. [Architecture overview](#architecture-overview)
3. [Setup for humans](#setup-for-humans)
4. [Setup for agents / CI](#setup-for-agents--ci)
5. [How to run each entry point](#how-to-run-each-entry-point)
6. [File-by-file reference](#file-by-file-reference)
7. [Troubleshooting](#troubleshooting)
8. [Known limits](#known-limits)
9. [Credits](#credits)

---

## Repository layout

```
UQCSHackathon/
├── README.md            ← this file
├── SETUP.md             ← Google OAuth walkthrough (5-min click path)
├── LICENSE
├── requirements.txt     ← Python deps (numpy, pillow, imageio, google-api,
│                          google-auth-oauthlib, yt-dlp)
├── .gitignore           ← blocks client_secret.json, token.json, work/, *.mkv
│
├── app.py               ← ★ MAIN: one-button Tk GUI (Upload / Download)
├── wrapper.py           ← local-only Tk GUI (no YouTube, just CLI wrap)
├── prototype.py         ← pure-Python reference implementation (no C++ dep)
├── main.py              ← original starter script (kept for history)
│
├── bin/
│   └── media_storage    ← compiled C++ binary (built from PulseBeat02 repo)
│
├── implementation.md    ← original design doc from the hackathon prompt
└── plan.md              ← original one-paragraph project pitch
```

**Files created at runtime** (all git-ignored):

- `client_secret.json` — your Google OAuth desktop client (never commit)
- `token.json` — cached OAuth token after first successful login
- `work/` — encoded MKVs waiting to be uploaded
- `work/downloads/` — videos fetched by yt-dlp
- `__pycache__/` — Python bytecode

---

## Architecture overview

```
                           ┌──────────────────────────┐
   file (any type) ──────▶ │   media_storage encode   │ ──▶ output.mkv
                           │  (C++: FFV1 + Wirehair)  │      (lossless)
                           └──────────────────────────┘
                                        │
                                        ▼
                           ┌──────────────────────────┐
                           │  YouTube Data API v3     │
                           │  videos.insert (upload)  │ ──▶ https://youtu.be/…
                           │  privacy: unlisted       │
                           └──────────────────────────┘
                                        │
                                        │  (title = "[yt-storage] filename.ext"
                                        │   so we can recover the original name)
                                        ▼
                           ┌──────────────────────────┐
                           │   yt-dlp download        │ ──▶ downloaded.mkv
                           └──────────────────────────┘
                                        │
                                        ▼
                           ┌──────────────────────────┐
                           │   media_storage decode   │ ──▶ original file
                           │  (C++: FEC reconstruct)  │      (SHA256 verified)
                           └──────────────────────────┘
```

### Why FFV1 and fountain codes?

- **FFV1** is a lossless intra-frame codec. Locally, every pixel round-trips
  bit-exactly. YouTube will re-encode to H.264 on upload — that's where
  Wirehair fountain codes earn their keep: extra redundancy packets let the
  decoder recover the original bytes even if a chunk of frames gets mangled
  by re-encoding.
- **libsodium** (XChaCha20-Poly1305) gives optional password-based encryption.
- **CRC32 / xxHash32** per-packet integrity so the decoder knows which
  packets to trust.

All of the above lives in the C++ binary; Python only orchestrates.

---

## Setup for humans

### 1. System dependencies

macOS (Homebrew):

```bash
brew install cmake libomp ffmpeg libsodium python@3.13
```

Linux equivalents live in the
[yt-media-storage README](https://github.com/PulseBeat02/yt-media-storage#installation).

### 2. Python dependencies

```bash
cd UQCSHackathon
pip install -r requirements.txt
# or:  python3 -m pip install --break-system-packages -r requirements.txt
```

### 3. Build the C++ binary (skip if `bin/media_storage` already works)

The committed binary at `bin/media_storage` is macOS arm64. On other
platforms, rebuild:

```bash
git clone https://github.com/PulseBeat02/yt-media-storage.git /tmp/yt-media-storage
cmake -S /tmp/yt-media-storage -B /tmp/yt-media-storage/build -DBUILD_GUI=OFF
cmake --build /tmp/yt-media-storage/build -j
cp /tmp/yt-media-storage/build/media_storage bin/
```

Verify:

```bash
./bin/media_storage
# should print the "Usage:" help text
```

### 4. Google OAuth (only for `app.py`, not for `wrapper.py` / `prototype.py`)

Follow the click-by-click walkthrough in `SETUP.md`. Result: a file named
`client_secret.json` in this folder. First run of `app.py` will pop a browser
tab for consent; after that, `token.json` is cached and it's silent.

---

## Setup for agents / CI

Minimum reproducible steps, no interaction:

```bash
# 1. deps
brew install cmake libomp ffmpeg libsodium
pip install -r UQCSHackathon/requirements.txt

# 2. binary
BIN=UQCSHackathon/bin/media_storage
test -x "$BIN" || {
  git clone --depth 1 https://github.com/PulseBeat02/yt-media-storage.git /tmp/ymstor
  cmake -S /tmp/ymstor -B /tmp/ymstor/build -DBUILD_GUI=OFF
  cmake --build /tmp/ymstor/build -j
  cp /tmp/ymstor/build/media_storage "$BIN"
}

# 3. local round-trip test (no OAuth needed)
python3 UQCSHackathon/wrapper.py encode UQCSHackathon/README.md /tmp/test.mkv
python3 UQCSHackathon/wrapper.py decode /tmp/test.mkv /tmp/test_out
cmp UQCSHackathon/README.md /tmp/test_out && echo "ROUND-TRIP OK"
```

Environment variables:

| Var | Default | Purpose |
|-----|---------|---------|
| `MEDIA_STORAGE_BIN` | `<repo>/bin/media_storage` | Override C++ binary path |

For the YouTube path (`app.py`), you need:

- `client_secret.json` in this folder (Google OAuth Desktop app JSON)
- User interaction on first run (browser consent). No headless mode.
  → If automating uploads, pre-authenticate once locally, then keep
  `token.json` in a **secret** store (not git) and copy it in on CI.

---

## How to run each entry point

### `app.py` — one-button GUI (recommended demo)

```bash
python3 UQCSHackathon/app.py
```

Two buttons:

- **⬆ Encode + Upload** — pick a file, get a YouTube URL back. Handles OAuth
  on first run.
- **⬇ Download + Decode** — paste a URL, pick output folder, get the file
  back with its original name and extension (recovered from video title).

### `wrapper.py` — local Tk GUI, no YouTube

```bash
python3 UQCSHackathon/wrapper.py            # GUI
python3 UQCSHackathon/wrapper.py encode file.pdf out.mkv
python3 UQCSHackathon/wrapper.py decode out.mkv restored.pdf
```

Useful when you don't have OAuth set up or want to prove the pipeline
independently of YouTube.

### `prototype.py` — pure-Python reference

```bash
python3 UQCSHackathon/prototype.py gui
python3 UQCSHackathon/prototype.py encode file.txt out.mkv
python3 UQCSHackathon/prototype.py decode out.mkv output_dir
```

Doesn't call the C++ binary at all. Uses numpy + imageio + ffv1. Slower and
less resilient (no fountain codes) but easy to reason about, and handy if
you want to explain the concept without a native dependency.

### Underlying CLI (bypasses Python)

```bash
./bin/media_storage encode --input file.pdf --output out.mkv [--encrypt --password P] [--hash crc32|xxhash]
./bin/media_storage decode --input out.mkv --output restored.pdf [--password P]
./bin/media_storage stream-encode --input file --url rtmp://... [--bitrate 8000]
./bin/media_storage stream-decode --url <playback_url> --output file
```

---

## File-by-file reference

| File | Purpose | Depends on |
|------|---------|------------|
| `app.py` | Main GUI. Encode + auto-upload to YouTube, download + decode. Recovers original filename from video title tag `[yt-storage] name.ext`. | `bin/media_storage`, `google-api-python-client`, `google-auth-oauthlib`, `yt-dlp`, `client_secret.json` |
| `wrapper.py` | Local-only GUI + CLI wrapper around `bin/media_storage`. No network, no OAuth. Good for testing. | `bin/media_storage` |
| `prototype.py` | Pure-Python encode/decode. No C++ dep. Illustrative reference. | `numpy`, `pillow`, `imageio`, `imageio-ffmpeg` |
| `main.py` | Original starter code from the hackathon prompt. Kept for history — do **not** use, it targets lossy MP4 and has `pytube`/`moviepy.editor` import breakage on modern Python. | — |
| `bin/media_storage` | Compiled C++ binary from PulseBeat02/yt-media-storage. FFV1 encode/decode, Wirehair FEC, libsodium crypto, RTMP streaming. | ffmpeg dylibs, libsodium |
| `SETUP.md` | Step-by-step Google Cloud Console OAuth setup. | — |
| `requirements.txt` | Python deps for both `wrapper.py` and `app.py`. | pip |
| `.gitignore` | Blocks `client_secret*.json`, `token.json`, `.env*`, `work/`, `*.mkv`, `__pycache__/`. | — |
| `implementation.md` | Original design doc (still useful as a spec). | — |
| `plan.md` | Original one-paragraph pitch. | — |

---

## Troubleshooting

**"Access blocked" during OAuth**
- Add your Gmail as a test user: https://console.cloud.google.com/auth/audience → *Test users* → *+ Add users*. See `SETUP.md`.

**"Missing binary" error**
- `bin/media_storage` isn't built for your platform, or lost the exec bit.
  Rebuild (see setup step 3) or `chmod +x bin/media_storage`.

**Downloaded file has `.restored` extension instead of the original**
- Only happens if the YouTube video title doesn't start with `[yt-storage] `.
  Older uploads before that convention hit this — rename manually.

**Upload quota exhausted after ~6 files/day**
- YouTube Data API v3 free quota = 10,000 units/day, `videos.insert` costs
  ~1,600. Wait 24 h or use a second Google Cloud project. Full quota extension
  requires Google's audit form (weeks to months).

**Upload is 100× larger than the file**
- Expected. FFV1 is lossless; a 12 KB input becomes an ~8 MB MKV. Fine for a
  demo, painful for big files.

---

## Known limits

- macOS arm64 binary only (rebuild for other platforms — takes ~30 s).
- YouTube's H.264 re-encode is aggressive. Small files with the Wirehair
  redundancy survive; multi-GB files are risky. The reference project
  ([README](https://github.com/PulseBeat02/yt-media-storage)) has real
  streaming benchmarks.
- Videos default to **Unlisted**. Change `"unlisted"` → `"private"` in
  `app.py` if you want stricter access — but `yt-dlp` will then need
  browser cookies to download.
- No batching in `app.py`. One file per upload.

---

## Credits

- C++ core: **[PulseBeat02/yt-media-storage](https://github.com/PulseBeat02/yt-media-storage)** — FFV1 + Wirehair + libsodium.
- Wirehair fountain codes: [catid/wirehair](https://github.com/catid/wirehair).
- xxHash: [Cyan4973/xxHash](https://github.com/Cyan4973/xxHash).
- Python glue + GUI + YouTube integration: this repo.
