# Implementation Plan

## Project Goal
Build a hackathon demo where a user uploads a file via a webpage, the backend encodes it into a video, and the resulting video is uploaded to a private YouTube channel controlled by the team. A developer can then access the videos from the channel, download them, and decode them back into the original file.

This project is intentionally a proof of concept. The core logic should be based on the local prototype in [main.py](main.py) and the dependency set in [requirements.txt](requirements.txt), but refactored into a proper web app workflow.

## What We Are Building
- A webpage where a user can select a file from their computer.
- A backend service that accepts the file upload.
- A conversion process that turns the file into a video payload using the same binary-to-frame idea from the prototype.
- A private YouTube upload step that stores the resulting video in the team’s private channel.
- An admin/developer flow that retrieves the uploaded videos from the channel and restores them locally.

## Key Design Decision
This should not be built as a front-end-only app. Uploading to YouTube must happen on the backend because:
- YouTube API credentials should never live in the browser.
- We need a stable place to generate the video and keep metadata.
- The admin/developer side must maintain control and traceability.

## The Existing Prototype
The current [main.py](main.py) is a useful reference implementation because it demonstrates the core concept already:
- read a file as binary
- convert binary into a pixel-based representation
- generate a video from those frames
- reverse the process by extracting frames and reconstructing the file

The dependencies in [requirements.txt](requirements.txt) also indicate the intended technology stack:
- Pillow for image generation
- numpy for frame processing
- imageio and moviepy for video generation
- pytube for YouTube-related media access

This gives us a strong starting point for a demo-focused rebuild.

## Proposed Architecture

### 1. Frontend: Upload page
Build a simple web interface with:
- file picker
- upload button
- status messages
- maybe a small “processing” spinner
- optional file name and size display

The frontend should only collect the file and send it to the backend. It does not directly interact with YouTube.

### 2. Backend: Web API
Use a lightweight Python framework such as Flask or FastAPI.

Responsibilities:
- accept uploaded files
- save them temporarily
- compute metadata (name, size, checksum)
- call the file-to-video encoder
- generate a video file in a temporary output directory
- upload the video to the private YouTube channel
- save a local record of the mapping between original file and YouTube video ID
- return a success message and video link to the uploader

### 3. Encoder/decoder module
Reuse the core binary framing idea from [main.py](main.py), but refactor it into reusable functions:
- file_to_bytes(file_path)
- bytes_to_binary_string(data)
- binary_string_to_frames(binary_string, width, height, pixel_size, fps)
- frames_to_video(frames, output_path)
- video_to_frames(video_path)
- frames_to_binary_string(frames)
- binary_string_to_bytes(binary_string)

This module should become the core proof-of-concept logic and should be isolated from the API layer.

### 4. YouTube upload module
Add a dedicated upload flow that uses the YouTube Data API.

Workflow:
- authenticate using a service account or OAuth credentials for the team channel
- upload the generated video as private
- set privacy status to private
- optionally set metadata such as title, description, and tags
- save the returned YouTube video ID and URL in a database or JSON mapping file

This is the most important backend feature for the demo.

### 5. Developer retrieval workflow
The developers should have a separate admin tool or script that:
- lists videos from the private channel
- filters based on upload date or project tag
- downloads the video locally
- runs the decoder to restore the original file
- verifies the output checksum against the original metadata

This path can be a simple Python script or an admin page. It does not need to be public.

## Recommended System Flow
1. User selects a file on the webpage.
2. Frontend sends the file to the backend API.
3. Backend stores a temp copy of the file.
4. Backend computes metadata such as file name, extension, size, and checksum.
5. Backend encodes the file into a frame-based video.
6. Backend uploads the generated video to the private YouTube channel.
7. Backend saves the mapping: original file -> YouTube video ID -> metadata.
8. The user sees a success screen with the private video link or upload confirmation.
9. Developers later log in to the channel, retrieve the video, download it, decode it, and restore the file.

## Practical Implementation Plan

### Phase 1: Stabilize the prototype
- Turn the code in [main.py](main.py) into a modular library.
- Keep the encoding and decoding logic working for a small test file.
- Validate that a file can round-trip without corruption.
- Add checksums to verify integrity.

### Phase 2: Build the web app UI
- Create a simple HTML page with a file input and upload flow.
- Add progress/status feedback.
- Keep it minimal so the demo is clear and fast.

### Phase 3: Build the backend API
- Create a Flask or FastAPI app.
- Add an upload endpoint.
- Save the file in a temp directory.
- Trigger the encoder pipeline.
- Trigger the YouTube upload.
- Return a success response to the frontend.

### Phase 4: Add YouTube integration
- Set up a service account or channel-authorized credentials.
- Verify upload works in private mode.
- Restrict access to the team-owned channel.
- Save the video metadata in a local record.

### Phase 5: Build the developer retrieval path
- Create a script or admin page that lists videos from the channel.
- Download them locally.
- Decode them using the reverse function.
- Compare checksums and notify the developer if the restoration fails.

### Phase 6: Demo polish
- Show a clear summary page: uploaded file, generated video, YouTube link, and successful restore.
- Keep the demo to one small file type first, then expand where feasible.

## Recommended Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Python with Flask or FastAPI
- Media logic: Pillow, numpy, imageio, moviepy
- YouTube API: google-api-python-client
- Metadata storage: JSON file for demo purposes, or SQLite/Postgres if needed later
- Optional deployment: local host for demo, or a small hosted service if available

## Scope Notes for Hackathon Demo
The first working version should be intentionally narrow:
- only a single demo file type or a small set of file types
- limited file size
- a simple private-channel upload flow
- no broad production security work

The demo should prove the concept, not solve all edge cases.

## Risks and Mitigation

### Risk: The frame-based approach is too limited for large files
Mitigation:
- Use small files for the demo.
- Measure capacity early.
- Keep a realistic “demo file size” target.

### Risk: YouTube upload behavior may be inconsistent
Mitigation:
- Validate on a known test video before the live demo.
- Keep the upload flow backend-controlled and reproducible.
- Use a team-owned private channel only.

### Risk: Reconstructing the file may fail due to frame or data corruption
Mitigation:
- Add binary checksums and metadata headers.
- Keep exact file size and original name stored with the upload record.
- Add validation after decode.

### Risk: Browser upload and backend pipeline create delays
Mitigation:
- Show a processing spinner and status updates.
- Keep processing focused on a small demo input.

## Suggested Demo Narrative
- “Users upload a file on the website.”
- “The file is encoded into a private YouTube video.”
- “The video is stored in the team’s private channel.”
- “Developers download the video and reconstruct the original file.”

This is a clean and understandable project story for judges.

## Recommended Deliverables
1. A working webpage with a file upload form.
2. A backend encoder that transforms file data into a generated video.
3. A YouTube upload step for the team’s private channel.
4. A developer-side decoder that restores the original file from the video.
5. A short demo script showing a file being uploaded, stored, and recovered.

## Final Recommendation
The best path is to treat [main.py](main.py) as a prototype, not the final product. We should preserve the core idea—binary data embedded into video frames—but wrap it in a public-facing upload flow and a private YouTube storage backend. That gives us a realistic hackathon demo with a clear story, a web interface, and a developer retrieval workflow.
