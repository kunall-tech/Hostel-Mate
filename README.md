# HostelMate — Team Enthusiast

> **"Find what’s working in your hostel. Get help when it isn’t."**

Interactive Student & Warden Campus Hub built for the **ISTE PromptVerse** judging round. Works **100% offline** as a standalone single-file web application (`index.html` with `localStorage` state persistence), and optionally upgrades to **Live Gemini AI (`gemini-2.5-flash`)** when deployed on **Vercel** with `GEMINI_API_KEY`.

---

## Core Features (MVP)

1. **Ask HostelMate (Resident Assistant — English & Hinglish)**
   - One-click featured hero action: **`B-block ka cooler chal raha hai?`**
   - **Block-aware & resident-aware cooler recommendations:** Reports the requested block’s cooler first (`COOL-B2` for Block B). When unavailable, explicitly says so and recommends a working alternative (`COOL-A1` in Block A). For general queries (`"Paani kahan milega?"`), ranks working coolers by the active resident’s block without fabricating `"nearest"` distances.
   - **Typo tolerance, multi-intent & cross-record reasoning:** Handles misspelled queries (`"bblock ka coller"`), combined requests (`"B-block cooler aur dinner mein kya hai?"`), follow-ups (`"What about A-block?"`), and links Wi-Fi status (`WIFI-A3`) directly to active ticket `HM-401`.
   - **Action confirmation previews & double-submit lock:** Previews complaints, ticket joins, and gate passes before submission.
   - **Click-to-verify cards:** Every facility reply shows Name, ID, Location, Status, saved `Last updated` timestamp (only when updated), and **`View facility record`**.

2. **Unified Warden Inbox & Live Facility Management**
   - Demo role switch between fictional residents **Aarav Mehta (B-304)**, **Diya Kapoor (A-202)**, and **Warden**.
   - Selecting **Warden** opens the Unified Warden Inbox with **pending decisions first**, tabs (**All requests**, **Maintenance**, **Private complaints**, **Gate passes**), repair update logs, pass approve/decline decisions with reasons, and a **`Manage facilities`** drawer.

3. **My Gate Passes (`Demo pass`) & Privacy Isolation**
   - Rejects past departures and returns earlier than departure; requires exact date confirmation.
   - Submitted passes start `Pending`; approved passes carry a clear **`Demo pass`** label.
   - Private complaints remain strictly visible only to the submitting resident and Warden.

4. **Interactive Floor Map, Laundry Drums, Mess & Notices**
   - Floor 1–3 room map, animated laundry drum tracker, mess menu with collapsible Sunday Special poll, and filterable Notice Board.
   - 5 curated themes tucked inside a compact **Appearance** menu and responsive `390px` mobile navigation (**Ask**, **Requests**, **Facilities**, **Passes**).

---

## 45-Second Demo Flow

1. Start as **Aarav (B-304)** and click **`B-block ka cooler chal raha hai?`** → reports Block B (`COOL-B2`) **Working**.
2. Switch to **Warden** → click **`Manage facilities`** → mark `COOL-B2` **Unavailable** (saves `Last updated` timestamp).
3. Switch back to **Aarav (B-304)** and click **`Ask again`** → explicitly states Block B (`COOL-B2`) is **Unavailable** and recommends Block A (`COOL-A1`). Click **`View facility record`** to jump to `COOL-A1`.
4. Note the **`Offline assistant`** badge and refresh persistence via `localStorage`.

---

## Repository Structure

- `index.html` — Self-contained standalone application (HTML + inlined CSS & JS for zero-dependency evaluation)
- `styles.css` & `app.js` — Unbundled source CSS and JavaScript
- `api/ask.js` — Optional Vercel Serverless Function for server-side Gemini (`GEMINI_API_KEY`)
- `hostelmate-knowledge.txt` — Reference hostel guide
- `PROMPT_DOCUMENTATION.md` — Prompt engineering & grounding architecture log

## Deploying to Vercel

1. Import `https://github.com/kunall-tech/Hostel-Mate` on [vercel.com/new](https://vercel.com/new) (Framework Preset: **Other**).
2. *(Optional)* Add `GEMINI_API_KEY` in **Project Settings → Environment Variables** and redeploy to enable `Live Gemini AI (Server)` via `/api/ask`. Without it, the app automatically runs in **Offline assistant** mode.
