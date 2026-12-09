# HostelMate — Prompt Documentation (Team Enthusiast)

**Competition:** ISTE PromptVerse  
**Project:** HostelMate (`https://github.com/kunall-tech/Hostel-Mate`)  
**Tagline:** *"Find what’s working in your hostel. Get help when it isn’t."*

---

## 1. Design & Product Objective

Hostel residents frequently walk between floors or blocks only to find a water cooler unavailable or laundry machines busy, duplicate maintenance complaints in group chats, and lack transparent status tracking for private complaints and gate passes.

Our goal was to design and prompt-engineer an **offline-first, single-source-of-truth** web application where a resident assistant (**Ask HostelMate**), summary cards, floor map, facility trackers, and a **Unified Warden Inbox** all read and mutate the exact same persisted local records (`localStorage`), with zero fabricated availability or repair times.

---

## 2. Iterative Prompt & Architecture Log

### Phase 1 — Visual Identity, Motion & Multi-Theme System
- **Prompt Goal:** Replace generic flat AI layouts with a campus-themed architectural aesthetic featuring 5 themes (`midnight`, `emerald`, `gold`, `porcelain`, `sage`), subtle spotlight panels, animated laundry drum SVGs, and a moving blueprint/window canvas background (`#campus-bg`) that respects `prefers-reduced-motion: reduce`.
- **Design Refinement:** Moved theme swatches into a compact **Appearance** menu, gave the Sunday Special dinner poll lower visual prominence (`<details>`), and refined the hero to showcase one tagline (`"Find what’s working in your hostel. Get help when it isn’t."`) and one memorable action (`B-block ka cooler chal raha hai?`) alongside `Report an issue`.

### Phase 2 — Unified Data Model & Strict Isolation
- **Prompt Rules Enforced:**
  - **Single Source of Truth (`state.facilities`, `state.tickets`, `state.gatePasses`, `state.notices`):** Persisted in `localStorage` (`hostelmate_enthusiast_demo_v1`).
  - **Shared Cooler Recommendation Function (`getCoolerRecommendation`):** Used identically by Ask HostelMate, Hero Telemetry summary cards, and suggested actions so the UI never contradicts itself.
  - **Privacy Isolation:** Private complaints (`visibility: "private"`) and gate passes are strictly scoped to the submitting resident (`aarav` or `diya`) and the **Warden** view—never exposed in shared feeds or other residents' views.
  - **No Mistaken Authorization:** Approved gate passes display a **`Demo pass`** badge and fictional resident disclaimer.

### Phase 3 — Grounded English & Hinglish Resident Assistant
- **Prompt Grounding Constraints:**
  1. **Answer the exact block asked first:** For `"B-block ka cooler chal raha hai?"`, check `COOL-B2` (`Block B`) first. If `Unavailable`, state that explicitly before recommending working `COOL-A1` (`Block A`).
  2. **General water queries (`"Paani kahan milega?"`):** Rank working coolers using the active resident’s block (`resident.block`).
  3. **No fabricated claims:** Never claim `"nearest"` or `"closest"` without route/distance data; never invent repair ETAs; never invent `"Last updated"` timestamps (render `"Last updated"` only when backed by a saved `updatedAt` timestamp).
  4. **All-unavailable fallback:** Explicitly report `"No working cooler is currently confirmed"` when no cooler is working.
  5. **Action Previews & Double-Submit Guard:** Gate passes, complaints, and ticket joins show an inline confirmation preview (`Confirm & Submit`) and lock on confirmation to prevent duplicate submissions.

### Phase 4 — AI Enhancements & Optional Server-Side Gemini Hook
- **Typo & Hinglish Normalization (`normalizeAiInput`):** Resolves common typos (`"coller"`, `"panni"`, `"bblock"`, `"diner"`, `"gatepas"`) without modifying IDs (`HM-404`, `GP-881`) or timestamps.
- **Multi-Intent & Context Memory:** Supports combined queries (e.g., `"B-block cooler aur dinner mein kya hai?"`), pronoun/block follow-ups (`"What about A-block?"`), Wi-Fi cross-record linking (`WIFI-A3` + `HM-401`), and `"Say another way"` rephrasing (`Friendly` / `Hinglish` / `Crisp`).
- **Server-Side Gemini Endpoint (`api/ask.js`):** When hosted on Vercel with `GEMINI_API_KEY` set in server environment variables, `api/ask.js` calls `gemini-2.5-flash` with `systemInstruction` strictly binding answers to the live JSON snapshot (`LIVE_SNAPSHOT`) and allowed action schema. When offline or unconfigured, the app transparently labels itself **`Offline assistant`**.

---

## 3. System Prompt Used in `api/ask.js`

```text
You are HostelMate, a friendly campus hostel assistant for Team Enthusiast.
Respond in warm, conversational English / natural Hinglish / concise bullet points (matching resident tone).
STRICT GROUNDING RULE: Base every fact strictly on the LIVE_SNAPSHOT JSON.
Never invent availability, nearest distances without route data, gate-pass permissions, or repair ETAs.
Allowed JSON actions: ["find_facility", "track_request", "prepare_gate_pass", "prepare_complaint", "prepare_join_ticket", "answer"].
Prefer action="find_facility" for cooler/water/laundry/wifi queries and action="track_request" for HM-/GP- tracking queries so the UI attaches verified live cards.
```

---

## 4. End-to-End Verification Checklist (Headless Edge)

- **Hero & Offline Mode:** Verified single assistant entry point, `Appearance` menu, collapsed dinner poll, `Offline assistant` label, and zero initial `Last updated` timestamps.
- **Judging Journey (Coolers):** Verified Aarav's `B-block ka cooler chal raha hai?` → Warden `Manage facilities` marks `COOL-B2` `Unavailable` → Aarav clicks `Ask again` → reports Block B unavailable, recommends `COOL-A1`, and `View facility record` highlights `#facility-card-COOL-A1`.
- **General Query & Edge Cases:** Verified Diya's `"Paani kahan milega?"` ranks Block A (`COOL-A1`) first; verified all-coolers-unavailable response; verified typo, multi-intent, and Wi-Fi cross-record linking; verified `390px` mobile layout with compact navigation and zero horizontal overflow; verified `localStorage` persistence across refresh.
