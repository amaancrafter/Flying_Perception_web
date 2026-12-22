# Flight Plan · Perception of Flying in VR

A personal PhD workspace: a scroll-animated flight path and a zoomable map of the research roadmap, where every stage and sub-section has an overview, Notion-like notes (headings, tables, checklists, images), a Figma-like canvas board (sticky notes, boxes, arrows, images), a to-do board and a papers list. Ctrl/⌘ K searches everything.

This repo holds **only the app**. Your content lives in the private repo `Flying_Perception_database` as `workspace.json` (plus `images/`). The app reads and writes it through the GitHub API with a fine-grained token that stays in your browser.

## First-time setup

1. **Turn on GitHub Pages:** this repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`. The site appears at `https://amaancrafter.github.io/Flying_Perception_web/`.
2. **Make a token:** GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Repository access: *Only select repositories* → `Flying_Perception_database`.
   - Permissions → Repository → **Contents: Read and write**. Nothing else.
3. Open the site → gear icon → paste the token → **Connect and test**.

## How saving works

- Every change is kept in the browser immediately and committed to `workspace.json` about 4 seconds after you stop editing. The pill in the top bar shows the state; click it to save now.
- Each save is a commit, so GitHub history is your undo for anything.
- If the file changed elsewhere (another device), the app asks whether to load the GitHub version or overwrite it.
- Settings → **Download backup** exports the whole workspace as JSON; **Import JSON file** restores one.

## Develop locally

```bash
npm install
npm run dev
```

Built with Vite, React, React Flow (boards), TipTap (notes) and Framer Motion (animations).
