# Social Research Hub (SRH) — Threads Reader

A lightweight reader for public Threads posts. Paste a public Threads post URL, display it through Meta's official tokenless oEmbed service, and save a reference with local research notes.

## Current product scope

- Search Threads posts by keyword by opening the official Threads search page (relevance or recent ordering).
- Read eligible public Threads posts by URL.
- Support Threads post permalinks and short `/t/{id}` links on `threads.com` and legacy `threads.net`.
- Render the post using Meta's official Threads oEmbed response and embed script.
- Save a reference title, tags, and research notes in the current browser's local storage.
- Search the local saved-reference library.
- Open the original post on Threads.

## Explicit limitations

- Keyword search is a handoff to the official Threads website; results are not automatically imported into SRH.
- This is not a Threads crawler or bulk data collector.
- It does not import or connect a Threads account.
- It does not request or store Threads passwords, OAuth tokens, or API secrets.
- It does not bulk-download posts, replies, likes, profile data, or media.
- Private, deleted, restricted, or otherwise ineligible posts may not embed.
- Saved references are local to one browser/device; there is no account sync or shared multi-user workspace in this version.
- Meta controls embed availability, rendering, and applicable usage terms.

## Architecture

- `frontend/`: React, TypeScript, Vite, Tailwind CSS, responsive PWA scaffold.
- Threads web search: keyword-search handoff; Threads may require the user to sign in.
- Meta Threads oEmbed: public-post rendering; no user account connection.
- Browser local storage: saved URLs, labels, tags, and notes.
- `backend/` and `supabase/`: retained as legacy research-platform scaffolding, not required by the current Threads Reader flow and not part of the Vercel frontend deployment.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Deployment

Deploy the `frontend` directory as a Vite project on Vercel:

- Root Directory: `frontend`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

No Supabase environment variables or Threads API credentials are required for the current reader feature.

## Privacy

SRH stores saved reference metadata and notes in browser local storage. When a user loads a post, the browser requests the official Threads oEmbed endpoint and loads the official Threads embed script. The post content itself remains hosted by Meta/Threads. Do not use this tool to bypass privacy settings or platform restrictions.
