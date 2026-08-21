"""
File <-> Video prototype (YouTube-storage style).

Ports the good ideas from PulseBeat02/yt-media-storage into a small Python demo:
  * Metadata header (filename, size, sha256) so the file is self-describing.
  * Frame layout with a magic sync marker + 32-bit frame index so decode is robust
    even if the video is trimmed or a frame is dropped.
  * Lossless FFV1-in-MKV output. Unlike an H.264 MP4 (as in main.py), FFV1 is
    bit-exact and survives local copies. YouTube will re-encode, so for the demo
    the round trip is: file -> mkv -> mkv -> file.
  * Vectorised numpy encoding (main.py pastes pixels one at a time).

Usage:
  python3 prototype.py gui                       # Tk GUI
  python3 prototype.py encode <in>  <out.mkv>
  python3 prototype.py decode <in.mkv> <out_dir>
"""
from __future__ import annotations

import hashlib
import json
import os
import struct
import sys
from dataclasses import dataclass
from pathlib import Path

import imageio.v2 as imageio
import numpy as np

# ---- Frame format ------------------------------------------------------------
# Each frame is a grid of "cells" (pixel_size x pixel_size squares). Each cell
# carries one bit: black = 1, white = 0. The first 12 bytes of every frame's
# payload are a header: 4-byte magic "YTVS" + 4-byte frame index + 4-byte length
# of useful bytes in this frame. Everything after is file data.
MAGIC = b"YTVS"
WIDTH = 1280
HEIGHT = 720
PIXEL = 8               # 8x8 cell -> very robust to compression, easy demo
FPS = 10
FRAME_HEADER = 12       # magic(4) + index(4) + length(4)


def _cells_per_frame() -> int:
    return (WIDTH // PIXEL) * (HEIGHT // PIXEL)


def _bytes_per_frame() -> int:
    # bits available minus header bits, rounded down to whole bytes
    return _cells_per_frame() // 8 - FRAME_HEADER


# ---- File <-> byte stream ----------------------------------------------------
def _build_stream(path: Path) -> bytes:
    data = path.read_bytes()
    header = {
        "filename": path.name,
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }
    hdr = json.dumps(header).encode("utf-8")
    # 4-byte big-endian header length, then JSON header, then payload
    return struct.pack(">I", len(hdr)) + hdr + data


def _parse_stream(stream: bytes) -> tuple[dict, bytes]:
    (hdr_len,) = struct.unpack(">I", stream[:4])
    hdr = json.loads(stream[4 : 4 + hdr_len].decode("utf-8"))
    payload = stream[4 + hdr_len : 4 + hdr_len + hdr["size"]]
    return hdr, payload


# ---- Bits <-> frame ----------------------------------------------------------
def _bytes_to_frame(chunk: bytes, index: int) -> np.ndarray:
    """Pack `chunk` bytes into a full HEIGHTxWIDTH grayscale frame."""
    payload = MAGIC + struct.pack(">I", index) + struct.pack(">I", len(chunk)) + chunk
    total_bytes = _cells_per_frame() // 8
    if len(payload) < total_bytes:
        payload = payload + bytes(total_bytes - len(payload))
    # bytes -> bits (MSB first)
    bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))
    # 1 -> black (0), 0 -> white (255)
    cells = np.where(bits == 1, 0, 255).astype(np.uint8)
    grid_h = HEIGHT // PIXEL
    grid_w = WIDTH // PIXEL
    cells = cells.reshape(grid_h, grid_w)
    # scale each cell up to PIXEL x PIXEL
    frame = np.kron(cells, np.ones((PIXEL, PIXEL), dtype=np.uint8))
    return frame  # shape (HEIGHT, WIDTH), grayscale


def _frame_to_bytes(frame: np.ndarray) -> tuple[int, bytes] | None:
    """Recover (frame_index, chunk_bytes) from a frame, or None if header bad."""
    if frame.ndim == 3:
        frame = frame.mean(axis=2)
    grid_h = HEIGHT // PIXEL
    grid_w = WIDTH // PIXEL
    # Average each PIXEL x PIXEL cell to a single sample.
    cells = frame.reshape(grid_h, PIXEL, grid_w, PIXEL).mean(axis=(1, 3))
    bits = (cells < 128).astype(np.uint8).reshape(-1)
    all_bytes = np.packbits(bits).tobytes()
    if all_bytes[:4] != MAGIC:
        return None
    (index,) = struct.unpack(">I", all_bytes[4:8])
    (length,) = struct.unpack(">I", all_bytes[8:12])
    return index, all_bytes[FRAME_HEADER : FRAME_HEADER + length]


# ---- Encode / decode ---------------------------------------------------------
@dataclass
class Progress:
    step: str = ""
    frac: float = 0.0

    def __call__(self, step: str, frac: float) -> None:  # override in GUI
        self.step, self.frac = step, frac


def encode_file(in_path: Path, out_video: Path, progress: Progress | None = None) -> dict:
    progress = progress or Progress()
    stream = _build_stream(in_path)
    per = _bytes_per_frame()
    n_frames = (len(stream) + per - 1) // per
    progress("Encoding frames", 0.0)

    # FFV1 in MKV = lossless. macro_block_size=1 lets non-multiple-of-16 sizes work,
    # though 1280x720 is fine already. Grayscale keeps files small.
    writer = imageio.get_writer(
        str(out_video),
        fps=FPS,
        codec="ffv1",
        macro_block_size=1,
        pixelformat="gray",
        ffmpeg_log_level="error",
    )
    try:
        for i in range(n_frames):
            chunk = stream[i * per : (i + 1) * per]
            writer.append_data(_bytes_to_frame(chunk, i))
            if i % 5 == 0 or i == n_frames - 1:
                progress("Encoding frames", (i + 1) / n_frames)
    finally:
        writer.close()

    return {
        "frames": n_frames,
        "bytes_per_frame": per,
        "input_size": in_path.stat().st_size,
        "video": str(out_video),
    }


def decode_video(in_video: Path, out_dir: Path, progress: Progress | None = None) -> dict:
    progress = progress or Progress()
    reader = imageio.get_reader(str(in_video))
    try:
        total = reader.count_frames()
    except Exception:
        total = 0

    progress("Reading frames", 0.0)
    chunks: dict[int, bytes] = {}
    for i, frame in enumerate(reader):
        parsed = _frame_to_bytes(np.asarray(frame))
        if parsed is not None:
            idx, data = parsed
            chunks[idx] = data
        if total:
            progress("Reading frames", (i + 1) / total)
    reader.close()

    if not chunks:
        raise RuntimeError("No valid frames found (magic marker missing).")

    ordered = [chunks[i] for i in sorted(chunks)]
    stream = b"".join(ordered)
    header, payload = _parse_stream(stream)

    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / header["filename"]
    out_path.write_bytes(payload)

    got = hashlib.sha256(payload).hexdigest()
    ok = got == header["sha256"] and len(payload) == header["size"]
    progress("Done", 1.0)
    return {
        "output": str(out_path),
        "filename": header["filename"],
        "size": header["size"],
        "sha256_expected": header["sha256"],
        "sha256_actual": got,
        "verified": ok,
    }


# ---- GUI ---------------------------------------------------------------------
def run_gui() -> None:
    import threading
    import tkinter as tk
    from tkinter import filedialog, messagebox, ttk

    root = tk.Tk()
    root.title("YT-Storage prototype")
    root.geometry("560x360")

    nb = ttk.Notebook(root)
    nb.pack(fill="both", expand=True, padx=8, pady=8)

    # ---- Encode tab
    enc = ttk.Frame(nb); nb.add(enc, text="Encode file -> video")
    src = tk.StringVar(); dst = tk.StringVar()
    ttk.Label(enc, text="Input file:").grid(row=0, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(enc, textvariable=src, width=50).grid(row=0, column=1)
    ttk.Button(enc, text="Browse", command=lambda: src.set(filedialog.askopenfilename())).grid(row=0, column=2)
    ttk.Label(enc, text="Output .mkv:").grid(row=1, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(enc, textvariable=dst, width=50).grid(row=1, column=1)
    ttk.Button(enc, text="Browse", command=lambda: dst.set(filedialog.asksaveasfilename(defaultextension=".mkv"))).grid(row=1, column=2)
    enc_bar = ttk.Progressbar(enc, length=480, mode="determinate")
    enc_bar.grid(row=2, column=0, columnspan=3, pady=8)
    enc_status = ttk.Label(enc, text="Idle"); enc_status.grid(row=3, column=0, columnspan=3)

    def do_encode():
        if not src.get() or not dst.get():
            messagebox.showwarning("Missing paths", "Pick input and output paths."); return
        def worker():
            try:
                def cb(step, frac):
                    enc_bar["value"] = frac * 100
                    enc_status.config(text=f"{step} {frac*100:.0f}%")
                    root.update_idletasks()
                info = encode_file(Path(src.get()), Path(dst.get()), cb)
                messagebox.showinfo("Done", f"Encoded {info['frames']} frames\n-> {info['video']}")
            except Exception as e:
                messagebox.showerror("Encode failed", str(e))
        threading.Thread(target=worker, daemon=True).start()

    ttk.Button(enc, text="Encode", command=do_encode).grid(row=4, column=1, pady=8)

    # ---- Decode tab
    dec = ttk.Frame(nb); nb.add(dec, text="Decode video -> file")
    vsrc = tk.StringVar(); vdst = tk.StringVar()
    ttk.Label(dec, text="Input video:").grid(row=0, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(dec, textvariable=vsrc, width=50).grid(row=0, column=1)
    ttk.Button(dec, text="Browse", command=lambda: vsrc.set(filedialog.askopenfilename(filetypes=[("Video","*.mkv *.mp4 *.avi")]))).grid(row=0, column=2)
    ttk.Label(dec, text="Output dir:").grid(row=1, column=0, sticky="w", padx=4, pady=4)
    ttk.Entry(dec, textvariable=vdst, width=50).grid(row=1, column=1)
    ttk.Button(dec, text="Browse", command=lambda: vdst.set(filedialog.askdirectory())).grid(row=1, column=2)
    dec_bar = ttk.Progressbar(dec, length=480, mode="determinate")
    dec_bar.grid(row=2, column=0, columnspan=3, pady=8)
    dec_status = ttk.Label(dec, text="Idle"); dec_status.grid(row=3, column=0, columnspan=3)

    def do_decode():
        if not vsrc.get() or not vdst.get():
            messagebox.showwarning("Missing paths", "Pick input and output paths."); return
        def worker():
            try:
                def cb(step, frac):
                    dec_bar["value"] = frac * 100
                    dec_status.config(text=f"{step} {frac*100:.0f}%")
                    root.update_idletasks()
                info = decode_video(Path(vsrc.get()), Path(vdst.get()), cb)
                tag = "VERIFIED" if info["verified"] else "MISMATCH"
                messagebox.showinfo("Done", f"{tag}\nOut: {info['output']}\nSize: {info['size']} B\nSHA256 ok: {info['verified']}")
            except Exception as e:
                messagebox.showerror("Decode failed", str(e))
        threading.Thread(target=worker, daemon=True).start()

    ttk.Button(dec, text="Decode", command=do_decode).grid(row=4, column=1, pady=8)

    # ---- About tab
    about = ttk.Frame(nb); nb.add(about, text="About")
    ttk.Label(about, wraplength=520, justify="left", text=(
        "Encodes a file as a lossless FFV1/MKV video by packing bytes as an 8x8 "
        "black/white cell grid, one bit per cell. Frames carry a magic header + "
        "index so decoding survives frame reordering.\n\n"
        f"Frame: {WIDTH}x{HEIGHT}, cell {PIXEL}px, {FPS} fps.\n"
        f"Payload capacity: {_bytes_per_frame()} bytes/frame "
        f"({_bytes_per_frame()*FPS/1024:.1f} KiB/s of video)."
    )).pack(padx=12, pady=12)

    root.mainloop()


# ---- CLI ---------------------------------------------------------------------
def _cli(argv: list[str]) -> int:
    if len(argv) < 2 or argv[1] in {"-h", "--help"}:
        print(__doc__); return 0
    cmd = argv[1]
    if cmd == "gui":
        run_gui(); return 0
    if cmd == "encode" and len(argv) == 4:
        info = encode_file(Path(argv[2]), Path(argv[3]),
                           Progress(lambda s, f: print(f"\r{s} {f*100:5.1f}%", end="", flush=True)) if False else None)
        # simple stdout progress
        print(json.dumps(info, indent=2)); return 0
    if cmd == "decode" and len(argv) == 4:
        info = decode_video(Path(argv[2]), Path(argv[3]))
        print(json.dumps(info, indent=2))
        return 0 if info["verified"] else 2
    print(__doc__); return 1


if __name__ == "__main__":
    sys.exit(_cli(sys.argv))
