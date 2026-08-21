# One-time Google setup (5 min)

You need an OAuth "Desktop app" client so `app.py` can upload to YouTube on
your behalf. It's free. Do this once — the token is cached after.

## Steps

1. **Create/pick a Google Cloud project**
   Go to https://console.cloud.google.com/ → top bar → "Select a project" →
   "New project" → name it anything (e.g. `yt-storage`).

2. **Enable the YouTube Data API v3**
   In the search bar type "YouTube Data API v3" → click it → **Enable**.

3. **Configure OAuth consent screen**
   Left menu → **APIs & Services → OAuth consent screen**.
   - User type: **External** → Create
   - App name: `yt-storage` (anything)
   - Support email + developer email: your Gmail
   - Scopes: leave empty, click Save and continue
   - **Test users**: add your own Gmail address (the one whose YouTube channel
     you'll upload to). Save.

4. **Create the OAuth client**
   Left menu → **APIs & Services → Credentials → + Create credentials →
   OAuth client ID**.
   - Application type: **Desktop app**
   - Name: `yt-storage-desktop`
   - Click **Create**, then **Download JSON**.

5. **Drop the file here**
   Rename the downloaded file to `client_secret.json` and put it in this
   folder (next to `app.py`):
   ```
   UQCSHackathon/client_secret.json
   ```

6. **Run the app**
   ```
   python3 UQCSHackathon/app.py
   ```
   Click **Encode + Upload** the first time — a browser window pops up asking
   you to log in and grant YouTube upload permission (you'll see a "Google
   hasn't verified this app" warning; click **Advanced → Go to yt-storage
   (unsafe)** — it's your own app, that's fine). After you allow, the app
   saves `token.json` and never asks again.

## What each button does

- **⬆ Encode + Upload** — takes the file you picked, runs the C++ binary to
  encode it into a lossless FFV1/MKV video, then uploads that .mkv to YouTube
  as **Unlisted** (so it's not public but doesn't need extra auth to fetch).
  Displays the resulting URL when done.

- **⬇ Download + Decode** — paste the URL, pick a folder, and it uses
  `yt-dlp` to grab the video and the C++ binary to decode it back to the
  original file. Shows SHA256 so you can prove it matches.

## Notes / quota

- YouTube Data API v3 free quota: ~6 uploads/day per project. Fine for a demo.
- Videos are uploaded as **Unlisted** by default (change in `app.py` if you
  want Private — Private videos need auth to download, so `yt-dlp` needs
  cookies). Unlisted is the sweet spot for a hackathon demo.
- The first-run OAuth screen shows an "unverified app" warning — that is
  normal for personal test apps and is safe because it's your own client.
