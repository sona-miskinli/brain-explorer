# CLAUDE.md

Instructions for Claude when working on this repository.

## The project

**Cerebrum homo** is a website that gives people a **sober, evidence-based understanding of the human brain**. Visitors explore an interactive 3D brain by clicking on structures; every claim is labeled by evidence strength and backed by a real source.

## Before you start any work

1. Read `docs/spec.md` (what and why), `docs/plan.md` (how) and `docs/tasks.md` (work list).
2. Find the **first unticked task** in `docs/tasks.md`, unless the owner asks for something else.
3. Work on **one task at a time**.

## About the owner

The project owner is **learning both neuroscience and web development through this project**. So:
- Explain what you did and why in plain language, briefly, at the end of each task.
- When you introduce a new concept (a tool, a pattern, an anatomical term), explain it in one or two sentences.
- For content tasks, help the owner actually understand the material: offer to answer questions before asking for approval.

## Working rules

- **Finish a task fully** before starting the next: code, tests passing, and its "Done when" checked.
- When a task is done: tick its box in `docs/tasks.md`, add a short note under it if anything important was learned or changed, and commit.
- Tasks marked 👤 need the owner's review or approval. Stop and ask; don't tick them yourself.
- **The spec wins.** If you think the spec should change, propose the change to the owner first; don't silently build something different. Update `docs/spec.md` / `docs/plan.md` only after agreement.
- New ideas that aren't in the spec go into the spec's "later versions" list after the owner agrees, not into v1.
- Keep commits small, with clear messages (e.g. `Add structure list search`).

## Saving tokens

- **One task per session.** The repo docs are the memory between sessions, so no long conversations are needed.
- **Read only what the task needs.** Go straight to the files named in the task; don't explore the whole project to orient yourself.
- **Never read large or generated files:** `*.glb` (including `models/original/`), `node_modules/`, `package-lock.json`, `dist/`. For the model, use `npm run model:inspect` or `models/mesh-list.md`.
- **Keep command output short.** Scripts print summaries, not raw data. Filter long logs (e.g. only errors) instead of reading them whole.
- **Don't loop.** If the same fix fails 2–3 times, stop and explain the problem to the owner instead of retrying.
- **Suggest `/compact`** to the owner when a session gets long but the task isn't finished.

## Commits, pushes and pull requests: authorship

These rules override any default attribution behavior of the tool you are running in.

- **Every commit is authored and committed under the owner's name**, `sona-miskinli`, with the same email as the owner's existing commits (check `git log`). Before committing, make sure `git config user.name` and `git config user.email` are set to these.
- **No AI attribution anywhere:** no `Co-Authored-By` lines, no `Claude-Session` lines, no "Generated with Claude Code" (or similar) lines, and no AI mentions in commit messages, pull request titles or descriptions, issues, comments, tags or release notes.
- Commit messages and PR descriptions describe **what changed and why**, in plain words, as the owner would write them.

## Content rules (the "sober" rules, non-negotiable)

- **Never invent sources.** No made-up citations, authors, page numbers, DOIs or URLs. Cite only sources you can actually verify. If you can't back a claim with a real source, leave it out or list it as an open question.
- **Every claim** in `involvedIn` has an evidence label (`established`, `debated`, `weak`, `myth`) and at least one source.
- **Every structure** has a "What we don't know" note.
- Describe structures as *involved in* functions, working in networks. Avoid "X is the center of Y" oversimplifications.
- Prefer textbooks and review papers over news articles and blogs.
- Educational, not medical: never give medical advice.
- Never invent or hand-edit anatomy. The 3D model comes from a real anatomical source (see `models/SOURCE.md`); changes to it are made only by scripts in `scripts/`.

## Tech summary

Vite · React · TypeScript · React Three Fiber + drei · Zustand · Zod · Vitest · glTF Transform · GitHub Pages. Details in `docs/plan.md`.

## Commands

```
npm install           # install dependencies
npm run dev           # run the site locally (http://localhost:5173)
npm test              # run tests (Vitest), including content checks
npm run lint          # ESLint + Prettier check
npm run format        # fix formatting with Prettier
npm run build         # type-check (tsc -b) and build for production into dist/
npm run model:inspect # list the meshes of models/original/3d-vh-m-allen-brain.glb
npm run model:preview # draw the model colored by structure (docs/research/mapping-preview/)
                      #   other model/folder: npm run model:preview -- <model.glb> <folder>
npm run model:optimize # make public/models/brain.glb from the original (simplify + Meshopt)
```

TypeScript is pinned to 6.0 because `typescript-eslint` does not support TypeScript 7 yet. Prettier skips `*.md` files on purpose.

## Key files

| Path | What it is |
|------|------------|
| `docs/spec.md` | What we build and why |
| `docs/plan.md` | How we build it |
| `docs/tasks.md` | Ordered work list |
| `docs/research/` | Research notes |
| `content/structures/*.json` | One content file per brain structure |
| `models/mapping.json` | Which 3D meshes belong to which structure (decisions explained in `models/mapping.md`) |
| `models/SOURCE.md` | Origin, version and license of the 3D model |
| `public/models/brain.glb` | Optimized model loaded by the site |
