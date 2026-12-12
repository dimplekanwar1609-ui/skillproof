# SkillProof — Prove, Don't Claim

A hackathon project for the **Student Life & Learning** theme.

Students pick a practical challenge, do the work, get a **transparent rubric-based evaluation**, and turn the result into a **shareable Proof Card**. No certificates, no black-box AI scores — every point maps to a published check.

## Run it

```bash
cd skillproof
npm install
npm run dev
```

Open the printed URL (default http://localhost:5173). The app uses hash routing, so every page is directly linkable, e.g. `http://localhost:5173/#/library`.

Production build:

```bash
npm run build
npm run preview
```

## What to try

1. **Dashboard** — overall evidence score, active draft, recent submissions, skill progress, suggested next challenge.
2. **Challenge Library** — 8 challenges across Python, Web Development, UI/UX Design, and Communication & Problem Solving. Search, filter by category and difficulty.
3. **Workspace** — open the sample challenge *Build a Student Expense Tracker*, click **Load sample** to fill the editor with a worked answer, then **Submit for evaluation**. Drafts autosave to localStorage.
4. **Evaluation** — score out of 100 across correctness, completeness, problem solving and clarity, with every check, strength and improvement listed.
5. **Proof Card** — print or save as PDF, copy the card link, copy the summary as Markdown, or download a `.md` file.
6. **Profile** — completed challenges, skill evidence, category progress, editable profile, reset demo data.

## How scoring works

`src/lib/evaluate.js` is a deterministic, rule-based engine that runs entirely in the browser. It never calls an AI model or any external API. Each of the four criteria is worth 25 points and is broken into named checks (requirement coverage, artefact detection, edge-case language, testing evidence, structure, sentence length, and so on). The evaluation page displays those checks, the detected signals and the requirement coverage, so any score can be audited.

This is a demo rubric, not an accredited assessment — the UI says so on both the evaluation and the proof card.

## Stack

- React 19 + Vite (JavaScript, no TypeScript)
- lucide-react icons
- Plain CSS with design tokens (no UI framework, no paid services)
- localStorage persistence (`skillproof.v1`), seeded with realistic sample data on first load

## Project structure

```
src/
  components/   reusable UI: buttons, badges, cards, progress ring, shell, modal, toast
  data/         challenge library and seed data
  lib/          rubric engine, storage, evidence selectors, hash router, helpers
  pages/        Dashboard, Library, Workspace, Evaluation, ProofCard, Profile
  state/        app context and reducer
```

Clearing site data (or **Profile → Reset demo data**) restores the sample workspace.
