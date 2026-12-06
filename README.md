# RDJ Resource Vault

Ultra-lightweight, zero-build searchable resource hub for RDJ short-form videos — built for 3+ drops per week on Vercel.

## How URLs Work
- **TikTok & YouTube Bio Link:** `https://your-domain.com/` (latest drop featured at top + instant search across all episodes)
- **Instagram & Facebook Comment-to-DM Link:** `https://your-domain.com/<episode-slug>` (e.g., `/4-claude-skills` opens directly to that video's links with zero hunting)

## Adding a New Video (30-Second Workflow)
1. Drop your episode cover image into `assets/` (e.g., `ep02-hero.jpg`, `ep02-tile.jpg`).
2. Add a new episode object at the **top** of the `"episodes"` array in `data/episodes.json` (set `"featured": true` on the newest one and `false` on the previous one).
3. Commit and push to `main` — Vercel auto-deploys globally in ~10 seconds.

## Updating Real Resource URLs & Social Links
Edit `data/episodes.json` to swap in your exact YouTube, Instagram, TikTok, and resource destination URLs anytime.
