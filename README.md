# ClipMachine Pro — Auto-Pilot AI Reel Studio (Vercel)

CapCut / Premiere Pro jaisi 9:16 Hindi Reels **1-Click Auto-Pilot** se seedha phone/browser me banane ke liye zero-dependency Vercel web app.

## Setup (Vercel par chalane ke steps)
1. Is folder ko GitHub repo me daalo (ya `npx vercel` chalao).
2. Vercel > New Project > repo import karo. Framework: **Other** (koi build command nahi).
3. **Settings > Environment Variables** me ye keys daalo:
   - `APP_PASSWORD` — khud ka lamba password (required)
   - **AI Script (Optional — bina iske bhi Free AI Writer chalta hai):**
     - `GEMINI_API_KEY`, `GEMINI_MODEL` (default: `gemini-2.5-flash`)
   - **AI Voice (Optional — bina inke bhi Free AI Voice chalta hai):**
     - `SARVAM_API_KEY` — Sarvam AI Bulbul v2 realistic Indian Hindi/regional voice ke liye
     - `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`
   - **Cloud Sync (Optional):**
     - **Supabase:** `SUPABASE_URL` aur `SUPABASE_SERVICE_ROLE_KEY` (ya `SUPABASE_ANON_KEY`). `supabase-schema.sql` ko Supabase SQL Editor me ek baar run karein.
     - **Firebase:** `FIREBASE_PROJECT_ID` aur `FIREBASE_API_KEY` (Firestore enabled).
4. Redeploy karo, app kholo, aur **Settings** tab me `APP_PASSWORD` daalkar **Save & Check Connection** dabao.

## Features
- **🚀 1-Click Auto-Pilot:** Ek tap me Live Google Trend pick -> Hindi Script -> 9:16 AI Background -> Sarvam/Free Voice -> VFX + SFX + Beat -> Auto-Render -> Auto-Download & Cloud Sync!
- **Free APIs Included:** Pollinations AI (Text + 9:16 Image), Google Trends India RSS, Wikimedia Commons, UselessFacts, AdviceSlip, JokeAPI, Free Multi-Language TTS.
- **Pro Edit Studio:** Kinetic Word-by-Word Typography, Color Grading LUTs, Ken Burns Zoom, Glitch/Shake VFX, Procedural Vine Boom/Whoosh/Beat Audio Mixer, Trending Memes, Creator `@handle` Watermark.
