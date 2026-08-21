"""
Python wrapper + Tk GUI around PulseBeat02/yt-media-storage.

The heavy lifting (FFV1 encoding, Wirehair fountain codes, CRC/xxHash packet
integrity, optional libsodium encryption) is done by the compiled C++ binary
`media_storage`. This wrapper just orchestrates it and shows a friendly UI.

Configure the binary path via env var MEDIA_STORAGE_BIN, or edit BIN below.

Usage:
    python3 wrapper.py            # launch GUI
    python3 wrapper.py encode <in> <out.mkv> [--password PWD] [--hash crc32|xxhash]
    python3 wrapper.py decode <in.mkv> <out_file> [--password PWD]
"""
from __future__ import annotations

import argparse
import hashlib
import os
import queue
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

_HERE = Path(__file__).resolve().parent
BIN = os.environ.get(
    "MEDIA_STORAGE_BIN",
    str(_HERE / "bin" / "media_storage"),
)


def _require_bin() -> str:
    if not (os.path.isfile(BIN) and os.access(BIN, os.X_OK)):
        raise FileNotFoundError(
            f"media_storage binary not found or not executable at: {BIN}\n"
            f"Set MEDIA_STORAGE_BIN env var to override."
        )
    return BIN


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _run(args: list[str], on_line=None) -> int:
    """Run the CLI and stream stdout/stderr lines to `on_line` if given."""
    proc = subprocess.Popen(
        args,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    assert proc.stdout is not None
    for line in proc.stdout:
        line = line.rstrip()
        if on_line:
            on_line(line)
        else:
            print(line)
    return proc.wait()


# ---- Python API --------------------------------------------------------------
def encode(
    input_path: Path,
    output_video: Path,
    password: str | None = None,
    hash_algo: str | None = None,
    on_line=None,
) -> None:
    args = [_require_bin(), "encode", "--input", str(input_path), "--output", str(output_video)]
    if password:
        args += ["--encrypt", "--password", password]
    if hash_algo:
        args += ["--hash", hash_algo]
    rc = _run(args, on_line)
    if rc != 0:
        raise RuntimeError(f"encode failed with exit code {rc}")


def decode(
    input_video: Path,
    output_file: Path,
    password: str | None = None,
    on_line=None,
) -> None:
    args = [_require_bin(), "decode", "--input", str(input_video), "--output", str(output_file)]
    if password:
        args += ["--password", password]
    rc = _run(args, on_line)
    if rc != 0:
        raise RuntimeError(f"decode failed with exit code {rc}")


# ---- GUI ---------------------------------------------------------------------
_CHUNK_RE = re.compile(r"chunk\s+(\d+)\s*/\s*(\d+)", re.IGNORECASE)


def run_gui() -> None:
    import tkinter as tk
    from tkinter import filedialog, messagebox, ttk

    root = tk.Tk()
    root.title("yt-media-storage — Python wrapper")
    root.geometry("720x520")

    # Binary status
    top = ttk.Frame(root); top.pack(fill="x", padx=10, pady=(10, 0))
    bin_var = tk.StringVar(value=BIN)
    ttk.Label(top, text="Binary:").pack(side="left")
    ttk.Entry(top, textvariable=bin_var, width=60).pack(side="left", padx=6, fill="x", expand=True)
    def pick_bin():
        p = filedialog.askopenfilename(title="Locate media_storage binary")
        if p:
            bin_var.set(p)
            global BIN
            BIN = p
    ttk.Button(top, text="Browse", command=pick_bin).pack(side="left")

    nb = ttk.Notebook(root); nb.pack(fill="both", expand=True, padx=10, pady=10)

    # ---- Encode tab
    enc = ttk.Frame(nb); nb.add(enc, text="Encode file → video")
    src = tk.StringVar(); dst = tk.StringVar(); pwd_e = tk.StringVar(); hash_var = tk.StringVar(value="crc32")

    def row(parent, r, label, var, browse_cmd):
        ttk.Label(parent, text=label).grid(row=r, column=0, sticky="w", padx=4, pady=4)
        ttk.Entry(parent, textvariable=var, width=52).grid(row=r, column=1, sticky="we")
        ttk.Button(parent, text="Browse", command=browse_cmd).grid(row=r, column=2, padx=4)

    row(enc, 0, "Input file:", src, lambda: src.set(filedialog.askopenfilename()))
    row(enc, 1, "Output .mkv:", dst, lambda: dst.set(filedialog.asksaveasfilename(defaultextension=".mkv", filetypes=[("Matroska","*.mkv")])))
    ttk.Label(enc, text="Password (optional):").grid(row=2, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(enc, textvariable=pwd_e, show="•", width=52).grid(row=2, column=1, sticky="we")
    ttk.Label(enc, text="Hash:").grid(row=3, column=0, sticky="w", padx=4, pady=4)
    ttk.Combobox(enc, textvariable=hash_var, values=["crc32", "xxhash"], state="readonly", width=15).grid(row=3, column=1, sticky="w")

    enc_bar = ttk.Progressbar(enc, length=600, mode="indeterminate")
    enc_bar.grid(row=4, column=0, columnspan=3, pady=(10, 4), sticky="we")
    enc_log = tk.Text(enc, height=10, wrap="none")
    enc_log.grid(row=5, column=0, columnspan=3, sticky="nsew", padx=4)
    enc.columnconfigure(1, weight=1); enc.rowconfigure(5, weight=1)

    def do_encode():
        if not src.get() or not dst.get():
            messagebox.showwarning("Missing paths", "Pick input and output paths."); return
        enc_log.delete("1.0", "end"); enc_bar.start(10)
        def worker():
            try:
                q: queue.Queue[str] = queue.Queue()
                def cb(line): q.put(line)
                t = threading.Thread(
                    target=lambda: encode(
                        Path(src.get()), Path(dst.get()),
                        password=pwd_e.get() or None,
                        hash_algo=hash_var.get(),
                        on_line=cb,
                    ),
                    daemon=True,
                )
                t.start()
                while t.is_alive() or not q.empty():
                    try:
                        line = q.get(timeout=0.1)
                        enc_log.insert("end", line + "\n"); enc_log.see("end")
                        m = _CHUNK_RE.search(line)
                        if m:
                            enc_bar.stop()
                            enc_bar.config(mode="determinate", maximum=int(m.group(2)), value=int(m.group(1)))
                    except queue.Empty:
                        pass
                t.join()
                enc_bar.stop()
                sh = _sha256(Path(src.get()))
                enc_log.insert("end", f"\nInput SHA256: {sh}\nDone.\n"); enc_log.see("end")
            except Exception as e:
                enc_bar.stop()
                messagebox.showerror("Encode failed", str(e))
        threading.Thread(target=worker, daemon=True).start()

    ttk.Button(enc, text="Encode", command=do_encode).grid(row=6, column=1, pady=8)

    # ---- Decode tab
    dec = ttk.Frame(nb); nb.add(dec, text="Decode video → file")
    vsrc = tk.StringVar(); vdst = tk.StringVar(); pwd_d = tk.StringVar()
    row(dec, 0, "Input video:", vsrc, lambda: vsrc.set(filedialog.askopenfilename(filetypes=[("Video", "*.mkv *.mp4 *.avi *.ts")])))
    row(dec, 1, "Output file:", vdst, lambda: vdst.set(filedialog.asksaveasfilename()))
    ttk.Label(dec, text="Password (optional):").grid(row=2, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(dec, textvariable=pwd_d, show="•", width=52).grid(row=2, column=1, sticky="we")

    dec_bar = ttk.Progressbar(dec, length=600, mode="indeterminate")
    dec_bar.grid(row=3, column=0, columnspan=3, pady=(10, 4), sticky="we")
    dec_log = tk.Text(dec, height=10, wrap="none")
    dec_log.grid(row=4, column=0, columnspan=3, sticky="nsew", padx=4)
    dec.columnconfigure(1, weight=1); dec.rowconfigure(4, weight=1)

    def do_decode():
        if not vsrc.get() or not vdst.get():
            messagebox.showwarning("Missing paths", "Pick input and output paths."); return
        dec_log.delete("1.0", "end"); dec_bar.start(10)
        def worker():
            try:
                q: queue.Queue[str] = queue.Queue()
                def cb(line): q.put(line)
                t = threading.Thread(
                    target=lambda: decode(
                        Path(vsrc.get()), Path(vdst.get()),
                        password=pwd_d.get() or None,
                        on_line=cb,
                    ),
                    daemon=True,
                )
                t.start()
                while t.is_alive() or not q.empty():
                    try:
                        line = q.get(timeout=0.1)
                        dec_log.insert("end", line + "\n"); dec_log.see("end")
                    except queue.Empty:
                        pass
                t.join()
                dec_bar.stop()
                sh = _sha256(Path(vdst.get()))
                dec_log.insert("end", f"\nOutput SHA256: {sh}\nDone.\n"); dec_log.see("end")
            except Exception as e:
                dec_bar.stop()
                messagebox.showerror("Decode failed", str(e))
        threading.Thread(target=worker, daemon=True).start()

    ttk.Button(dec, text="Decode", command=do_decode).grid(row=5, column=1, pady=8)

    # ---- About tab
    about = ttk.Frame(nb); nb.add(about, text="About")
    ttk.Label(about, justify="left", wraplength=680, text=(
        "Python wrapper around PulseBeat02/yt-media-storage. The C++ core "
        "encodes files into a lossless FFV1/MKV video using chunked packets "
        "with fountain-code redundancy (Wirehair) and CRC32/xxHash integrity. "
        "Optional password-based XChaCha20-Poly1305 encryption.\n\n"
        "Local round-trip is bit-exact (SHA256 verified). For a YouTube demo: "
        "upload the .mkv as a private video, then download it back with yt-dlp "
        "and run decode on the downloaded file.\n\n"
        "Live streaming (stream-encode / stream-decode) works via RTMP but is "
        "not exposed in this GUI yet — use the CLI directly."
    )).pack(padx=14, pady=14, anchor="w")

    root.mainloop()


# ---- CLI ---------------------------------------------------------------------
def _cli(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="wrapper.py", description="yt-media-storage wrapper")
    sub = p.add_subparsers(dest="cmd")
    sub.add_parser("gui")
    e = sub.add_parser("encode"); e.add_argument("input"); e.add_argument("output")
    e.add_argument("--password"); e.add_argument("--hash", choices=["crc32", "xxhash"])
    d = sub.add_parser("decode"); d.add_argument("input"); d.add_argument("output")
    d.add_argument("--password")
    args = p.parse_args(argv[1:])

    if args.cmd in (None, "gui"):
        run_gui(); return 0
    if args.cmd == "encode":
        encode(Path(args.input), Path(args.output), args.password, args.hash)
        print(f"Input SHA256: {_sha256(Path(args.input))}")
        return 0
    if args.cmd == "decode":
        decode(Path(args.input), Path(args.output), args.password)
        print(f"Output SHA256: {_sha256(Path(args.output))}")
        return 0
    p.print_help(); return 1


if __name__ == "__main__":
    try:
        sys.exit(_cli(sys.argv))
    except FileNotFoundError as e:
        print(str(e), file=sys.stderr); sys.exit(2)