# Script-to-Video Engine

A premium, open-source script-to-video generator that converts custom text scripts or AI-generated prompts into ready-to-publish short-form Reels (9:16) or Widescreen (16:9) cinematic videos. Renders with direct FFmpeg/MoviePy, generates natural TTS voiceovers, compiles randomized multi-clip backgrounds, and sends webhook status notifications.

---

## Brand & Aesthetic Update (Earth Tones)

The system features a luxury-focused, professional dark-mode design system styled in **Earth Tones**:
*   **Primary**: Deep Sage/Forest Green (`hsl(142, 35%, 45%)`)
*   **Accent**: Earthy Sand/Warm Gold (`hsl(28, 40%, 52%)`)
*   **Glow**: Harmonious organic gradients and micro-shadows.

---

## Core Workflow

1.  **Script Input**: Write your custom narration directly or use the integrated Gemini AI Script Assistant to generate viral drafts based on niches (Sci-Fi, Romance, Conspiracy, etc.).
2.  **Voiceover (TTS)**: Synthesize high-fidelity narration with multi-provider voice selections (Streamlabs, VibeVoice, LazyPy).
3.  **Video Assembly**: The rendering engine scans the `backgrounds/` directory for multiple short video clips, randomly shuffles them, compiles them back-to-back into a timeline, and trims the final background to fit your audio's duration perfectly.
4.  **Subtitle Overlay**: Render highly engaging, dynamic 1-2 word subtitles formatted with robust impact styles.
5.  **Notifications**: Get notified via Discord webhooks with final MP4 outputs uploaded directly.

---

## Tech Stack

*   **Frontend**: React 18, Vite 5, TypeScript 5, Tailwind CSS 3, shadcn/ui.
*   **Backend**: Python 3.11, FastAPI, Uvicorn.
*   **Media Processing**: FFmpeg, MoviePy, Pillow.
*   **AI Integrations**: Google Gemini, OpenRouter, Ollama, Nvidia NIM.

---

## Quick Start (Local Dev)

Install Node 20, pnpm, Python 3.11, and FFmpeg.

```bash
# 1. Start Frontend
pnpm install
pnpm dev

# 2. Start Backend (in a separate terminal)
python3.11 -m venv .venv
source .venv/bin/activate            # Windows: .\.venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn api_server:app --app-dir backend/src --reload --port 8000
```

Open `http://localhost:8080` to access the interactive dashboard.
