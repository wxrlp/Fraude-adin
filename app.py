"""
One-button GUI: pick a file -> Upload (encode + YouTube upload).
                paste URL   -> Download (yt-dlp + decode).

Uses PulseBeat02/yt-media-storage compiled binary for encode/decode
(UQCSHackathon/bin/media_storage), YouTube Data API v3 for upload,
and yt-dlp for download.

First-time setup:
  1) Put your Google OAuth client file at UQCSHackathon/client_secret.json
     (see SETUP.md).
  2) Run this script; the first upload opens a browser for consent
     and stores the token at UQCSHackathon/token.json for future runs.
"""
from __future__ import annotations

import hashlib
import json
import os
import queue
import subprocess
import sys
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

HERE = Path(__file__).resolve().parent
BIN = HERE / "bin" / "media_storage"
CLIENT_SECRET = HERE / "client_secret.json"
TOKEN_FILE = HERE / "token.json"
WORK_DIR = HERE / "work"
WORK_DIR.mkdir(exist_ok=True)

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


# ---- helpers -----------------------------------------------------------------
def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def run_cli(args: list[str], log) -> None:
    proc = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    assert proc.stdout is not None
    for line in proc.stdout:
        log(line.rstrip())
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"{args[0]} exited with code {rc}")


# ---- YouTube ----------------------------------------------------------------
def youtube_service(log):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            log("Refreshing Google token...")
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                raise FileNotFoundError(
                    f"Missing {CLIENT_SECRET}. See SETUP.md to create it (5 min)."
                )
            log("Opening browser for Google consent...")
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            creds = flow.run_local_server(port=0)
        TOKEN_FILE.write_text(creds.to_json())
        log(f"Token stored at {TOKEN_FILE}")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def upload_to_youtube(video_path: Path, title: str, log) -> str:
    from googleapiclient.http import MediaFileUpload

    yt = youtube_service(log)
    body = {
        "snippet": {
            "title": title,
            "description": "yt-media-storage payload — do not re-encode.",
            "categoryId": "22",
        },
        "status": {"privacyStatus": "unlisted", "selfDeclaredMadeForKids": False},
    }
    media = MediaFileUpload(str(video_path), chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/x-matroska")
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    log(f"Uploading {video_path.name} ({video_path.stat().st_size/1e6:.1f} MB)...")
    response = None
    while response is None:
        status, response = req.next_chunk()
        if status:
            log(f"  upload progress: {int(status.progress()*100)}%")
    vid = response["id"]
    url = f"https://youtu.be/{vid}"
    log(f"Uploaded: {url}")
    return url


TITLE_PREFIX = "[yt-storage] "


def download_from_youtube(url: str, out_dir: Path, log) -> tuple[Path, str | None]:
    """Returns (downloaded_video_path, original_filename_or_None)."""
    import yt_dlp

    out_dir.mkdir(exist_ok=True)
    outtmpl = str(out_dir / "%(id)s.%(ext)s")
    hook_log = lambda d: log(f"  {d.get('_percent_str','?')} {d.get('_speed_str','')}") if d.get("status") == "downloading" else None
    opts = {
        "format": "bestvideo/best",
        "outtmpl": outtmpl,
        "quiet": True,
        "no_warnings": True,
        "progress_hooks": [hook_log],
    }
    log(f"Downloading {url}...")
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=True)
        path = Path(ydl.prepare_filename(info))
    log(f"Downloaded to {path}")
    orig = None
    title = info.get("title", "") or ""
    if title.startswith(TITLE_PREFIX):
        orig = title[len(TITLE_PREFIX):].strip()
    return path, orig


# ---- GUI --------------------------------------------------------------------
def main() -> None:
    root = tk.Tk()
    root.title("YT-Storage")
    root.geometry("760x560")
    style = ttk.Style()
    if "aqua" in style.theme_names():
        style.theme_use("aqua")

    # top status line
    status_var = tk.StringVar(value=f"Binary: {BIN}  |  OAuth: {'ready' if CLIENT_SECRET.exists() else 'MISSING client_secret.json'}")
    ttk.Label(root, textvariable=status_var, foreground="gray").pack(fill="x", padx=10, pady=(8, 0))

    main_frame = ttk.Frame(root); main_frame.pack(fill="both", expand=True, padx=12, pady=12)

    # ---- Upload column
    up = ttk.LabelFrame(main_frame, text="  1. Upload a file to YouTube  ")
    up.pack(fill="x", pady=(0, 12))

    file_var = tk.StringVar()
    ttk.Label(up, text="File to store:").grid(row=0, column=0, sticky="w", padx=8, pady=(10, 4))
    ttk.Entry(up, textvariable=file_var, width=64).grid(row=0, column=1, sticky="we", padx=4)
    ttk.Button(up, text="Browse", command=lambda: file_var.set(filedialog.askopenfilename())).grid(row=0, column=2, padx=8)
    up.columnconfigure(1, weight=1)

    result_url_var = tk.StringVar()
    ttk.Label(up, text="Uploaded URL:").grid(row=1, column=0, sticky="w", padx=8, pady=4)
    url_entry = ttk.Entry(up, textvariable=result_url_var, width=64, state="readonly")
    url_entry.grid(row=1, column=1, sticky="we", padx=4)
    def copy_url():
        root.clipboard_clear(); root.clipboard_append(result_url_var.get())
    ttk.Button(up, text="Copy", command=copy_url).grid(row=1, column=2, padx=8)

    upload_btn = ttk.Button(up, text="⬆  Encode + Upload")
    upload_btn.grid(row=2, column=0, columnspan=3, pady=(6, 12))

    # ---- Download column
    dn = ttk.LabelFrame(main_frame, text="  2. Download a file from YouTube  ")
    dn.pack(fill="x")

    url_var = tk.StringVar()
    ttk.Label(dn, text="YouTube URL:").grid(row=0, column=0, sticky="w", padx=8, pady=(10, 4))
    ttk.Entry(dn, textvariable=url_var, width=64).grid(row=0, column=1, sticky="we", padx=4)
    ttk.Button(dn, text="Paste", command=lambda: url_var.set(root.clipboard_get() if root.clipboard_get() else "")).grid(row=0, column=2, padx=8)
    dn.columnconfigure(1, weight=1)

    out_var = tk.StringVar(value=str(Path.home() / "Desktop"))
    ttk.Label(dn, text="Save to folder:").grid(row=1, column=0, sticky="w", padx=8, pady=4)
    ttk.Entry(dn, textvariable=out_var, width=64).grid(row=1, column=1, sticky="we", padx=4)
    ttk.Button(dn, text="Browse", command=lambda: out_var.set(filedialog.askdirectory() or out_var.get())).grid(row=1, column=2, padx=8)

    download_btn = ttk.Button(dn, text="⬇  Download + Decode")
    download_btn.grid(row=2, column=0, columnspan=3, pady=(6, 12))

    # ---- Log pane
    log_frame = ttk.LabelFrame(root, text="  Log  ")
    log_frame.pack(fill="both", expand=True, padx=12, pady=(0, 12))
    log_text = tk.Text(log_frame, height=12, wrap="word")
    log_text.pack(fill="both", expand=True, padx=6, pady=6)

    q: queue.Queue[str] = queue.Queue()
    def log(msg: str) -> None:
        q.put(msg)
    def drain() -> None:
        try:
            while True:
                msg = q.get_nowait()
                log_text.insert("end", msg + "\n"); log_text.see("end")
        except queue.Empty:
            pass
        root.after(80, drain)
    root.after(80, drain)

    # ---- Actions
    def do_upload() -> None:
        if not file_var.get():
            messagebox.showwarning("Pick a file", "Choose the file to store."); return
        if not BIN.exists():
            messagebox.showerror("Missing binary", f"Compiled binary not found: {BIN}"); return
        if not CLIENT_SECRET.exists():
            messagebox.showerror("Missing OAuth", f"See SETUP.md to create:\n{CLIENT_SECRET}"); return
        upload_btn.state(["disabled"])
        def worker():
            try:
                src = Path(file_var.get())
                mkv = WORK_DIR / (src.name + ".mkv")
                log(f"Input SHA256: {sha256(src)}")
                log("Encoding to lossless video...")
                run_cli([str(BIN), "encode", "--input", str(src), "--output", str(mkv)], log)
                url = upload_to_youtube(mkv, title=f"{TITLE_PREFIX}{src.name}", log=log)
                result_url_var.set(url)
                log("--- All done. Copy the URL and use it to download later.")
            except Exception as e:
                log(f"ERROR: {e}"); messagebox.showerror("Upload failed", str(e))
            finally:
                upload_btn.state(["!disabled"])
        threading.Thread(target=worker, daemon=True).start()
    upload_btn.configure(command=do_upload)

    def do_download() -> None:
        if not url_var.get():
            messagebox.showwarning("Paste a URL", "Give me the YouTube URL to fetch."); return
        if not BIN.exists():
            messagebox.showerror("Missing binary", f"Compiled binary not found: {BIN}"); return
        download_btn.state(["disabled"])
        def worker():
            try:
                dl_dir = WORK_DIR / "downloads"
                video, orig_name = download_from_youtube(url_var.get(), dl_dir, log)
                out_folder = Path(out_var.get()); out_folder.mkdir(parents=True, exist_ok=True)
                if orig_name:
                    out_path = out_folder / orig_name
                    log(f"Original filename recovered from title: {orig_name}")
                else:
                    out_path = out_folder / (video.stem + ".restored")
                    log("No filename tag in video title — saving as .restored")
                log("Decoding video back to file...")
                run_cli([str(BIN), "decode", "--input", str(video), "--output", str(out_path)], log)
                log(f"Output SHA256: {sha256(out_path)}")
                log(f"--- Restored file: {out_path}")
                messagebox.showinfo("Done", f"Restored to:\n{out_path}")
            except Exception as e:
                log(f"ERROR: {e}"); messagebox.showerror("Download failed", str(e))
            finally:
                download_btn.state(["!disabled"])
        threading.Thread(target=worker, daemon=True).start()
    download_btn.configure(command=do_download)

    root.mainloop()


if __name__ == "__main__":
    main()
