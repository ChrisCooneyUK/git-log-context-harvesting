---
name: derive-claude-context
description: Use this skill when the user wants to "generate a CLAUDE.md", "bootstrap project context from git", "build a context file from the git history", "summarise this codebase for Claude", "write a CLAUDE.md from the commit log", "create AGENTS.md / CONTEXT.md", "refresh the CLAUDE.md", "audit the conventions in this repo", or otherwise wants a markdown context document for an existing repository, derived from its git history and current code. Use this even when the user just says "give Claude context for this repo" or "write a doc that captures how we work here".
version: 0.1.0
---

# Derive a CLAUDE.md from Git History

End-to-end workflow for producing a high-signal `CLAUDE.md` (or `AGENTS.md`/`CONTEXT.md` if requested) by analysing a project's git history alongside its current code. The output is meant to be read by future Claude sessions before they make changes — so the document's job is to **prevent unwanted refactors, surface intentional inconsistencies, and capture decisions that the code alone doesn't explain**.

## When to use this skill

Use it when the user wants context derived from history, **not** when they want a generic project README or API documentation. The signal is: they care about *why* the code looks the way it does, not just what it does.

Skip if the repo has fewer than ~20 commits — there isn't enough signal to derive much beyond what the code itself says.

## Core principle

Code tells you the **current state**. Git history tells you **what was tried, what was reverted, what's in the middle of changing, and what was deliberately left inconsistent**. The doc you write must blend both. A file-tree snapshot is not enough — neither is a commit timeline. You're synthesising.

## Workflow

### Step 1: Establish basic shape

```bash
git log --oneline | wc -l                   # how much history is there
git log --oneline | head -50                 # most recent surface
git log --oneline --reverse | head -30       # how the project began
git ls-files | wc -l                         # current size
git ls-files                                 # current layout
```

Note the size, the language/framework, and the rough timeline (initial commit → most recent). If the repo has <20 commits, stop and tell the user there isn't enough history yet.

### Step 2: Find what's been removed

This is the single most valuable signal — features that existed and were pulled out. The reasons are usually in the commit messages.

```bash
git log --pretty=format: --diff-filter=D --name-only | grep -v '^$' | sort -u
git log --oneline | grep -iE "^[a-f0-9]+ (revert|drop|remove)" | head -40
git log --oneline | grep -iE "^[a-f0-9]+ fix"
```

For each cluster of removals, find the lifecycle:

```bash
git log --oneline --reverse | grep -i "<concept>"
```

This shows you when the concept was added, how it grew, and how/why it was removed. The reason in the removal commit is gold — quote it in the doc.

### Step 3: Find churn hotspots

Files changed a lot are usually where the conventions live (or where they're contested).

```bash
git log --pretty=format: --name-only | grep -v '^$' | sort | uniq -c | sort -rn | head -30
```

For the top 5–10 files, scan their commit history:

```bash
git log --oneline -- <file>
```

Read the file as it stands now. The combination tells you what the file's stable conventions are vs what's still moving.

### Step 4: Derive the commit-message convention

```bash
git log --pretty=format:"%s" | grep -oE "^[a-zA-Z]+:" | sort | uniq -c | sort -rn | head -20
```

Top prefixes reveal the project's commit style (e.g. `feat:`, `fix:`, `readme:`, `<resource>:`). Note whether messages are lowercase, capitalised, conventional-commits, etc. Capture this in a short "Commit style" section so future work matches.

### Step 5: Inventory layers

For each top-level `src/` (or equivalent) directory, list its files and read a representative sample. Build a table answering:

- What goes in this directory? (one-line purpose)
- Which resources/features have a file here, and which don't?

The asymmetry is the signal. If 4 of 7 resources have a service-layer wrapper and 3 don't, that's an *intentional inconsistency* worth documenting (with the reason — usually visible from the commit that introduced the wrapper).

### Step 6: Find heterogeneous patterns (intentional inconsistencies)

This is where most of the doc's value comes from. Look for the same concept implemented in **different shapes** across the repo:

- **Stores / repos**: are some classes, some object literals, some plain functions? `head -10 src/*Store.ts` reveals it fast.
- **Validation**: zod vs manual `typeof` checks? `grep -rn "safeParse\|typeof.*!==" src/`
- **Error responses**: shared helper vs raw `res.status(...).json(...)`?
- **ID parsing**: typed helper vs `parseInt`?
- **Auth attachment**: middleware composition vs inline checks?

For each, decide: is this *unfinished migration* or *intentional inconsistency*? The git history disambiguates:
- A commit like `migrate /foo to parseId — others to follow` → migration
- A commit like `respond helpers (only used in games router for now)` or `tagStore: revert listLinks rename (was fine)` → intentional

Document migrations under "In-progress migrations" with a "don't blanket-finish" note. Document intentional ones under "Intentional inconsistencies" with the reason.

### Step 7: Find in-code TODOs and deprecation markers

```bash
grep -rn -E "(TODO|FIXME|NOTE|XXX|HACK)" src/ | head -40
grep -rn "@deprecated" src/
```

Each one is a tiny piece of context the original author left behind. Many TODOs are *deferred decisions*, not invitations — flag them in the doc so future Claude doesn't silently close them.

### Step 8: Derive the domain vocabulary

Read the type definitions (`types.ts`, schemas, models). Note:
- Which words are used (`session` vs `match`, `game` vs `title`, `player` vs `user`).
- Which distinctions are deliberate (e.g. Player ≠ User even when they overlap).

Cross-reference with commit messages — if the codebase uses `session` but a commit message ever says `match`, that's noise; if every commit consistently says `session`, that's a strong vocabulary signal.

Make a small table: `Concept | Word | Don't use`. This single table prevents an enormous class of "bad refactor" suggestions.

### Step 9: Find lessons embedded in fix commits

```bash
git log --oneline | grep -iE "^[a-f0-9]+ fix"
git log --format="%h %s%n%b" | head -200       # multi-line bodies have decision context
```

Each `fix:` is a bug that recurred or could recur. Pull the lesson into the doc as a one-liner ("Express literal paths must come before `:id` paths or they get shadowed — we hit this once already").

### Step 10: Cross-check by reading current code

Before writing the doc, read the entry point, one route, one store, one use case (or equivalent for the stack). Verify the picture you've built matches the actual files. If something doesn't match — trust the code, then update your understanding of the history (commits may have moved things since the message was written).

## Writing the document

### Target file

Default to `CLAUDE.md` at the repo root (auto-loaded by Claude Code). Use `AGENTS.md` if the user prefers, or `docs/CONTEXT.md` if they ask for a non-root location. Don't write to `README.md` — that's for humans first.

### Structure (in order of priority for the reader)

1. **One-line elevator pitch** — what the project is, in one sentence.
2. **Quick orientation** — directory tree with one-line purposes, plus the entry point.
3. **Domain vocabulary** — the word table.
4. **Resource layers** — a table showing which layers each resource has (and doesn't have).
5. **Cross-cutting patterns** — auth, errors, IDs, validation, events, logging, etc. One short section each.
6. **Intentional inconsistencies** — table or list, each with a *reason*. This is the section that prevents most bad refactors.
7. **In-progress migrations** — what NOT to blanket-finish.
8. **Removed concepts** — do not reintroduce; quote the reason from history.
9. **Concrete lessons embedded in commits** — short bullets.
10. **Tooling & workflow** — TS config, scripts, CI, deploy basics.
11. **Commit style** — one short paragraph.
12. **"If you're about to…" cookbook** — practical guidance for common tasks. Maps user intents to the right convention.

Sections 6–8 are the highest-value. If you have to cut, keep those.

### Voice and length

- Write to a future Claude, not a human reviewer. Direct, terse, no fluff.
- Concrete > abstract. "Use `parseId` only in routes you're already changing" beats "follow the migration pattern".
- Quote actual commit messages when they capture a decision well — they're more authoritative than a paraphrase.
- Aim for ~150–250 lines for a medium project. Longer is fine if dense; padding kills usefulness.
- Avoid em-dashes, marketing voice, or hedging ("might want to consider"). State the rule.

### What not to include

- API endpoint list — that belongs in the README.
- Generic Express/React/Node best practices — Claude already knows those.
- Things derivable from running the code (file tree depth beyond ~2 levels, type signatures, exhaustive function lists).
- Anything not grounded in the actual git history of *this* repo.

## After writing

1. Show the file to the user before committing it.
2. Ask if any section overstates or understates a convention — they'll know.
3. Commit on their say-so with a message like `docs: CLAUDE.md (codebase context derived from git history)`.

## Refresh workflow

If a `CLAUDE.md` already exists and the user wants it refreshed:

1. Read the current file.
2. Run the analysis steps above on commits **since** the file was last modified (`git log --since=<date>` or `git log <file>..HEAD`).
3. For each new finding, decide: does this update an existing section, add a new "intentional inconsistency", graduate a "migration in progress" to "stable convention", or move a "removed concept" to "reintroduced"?
4. Show the diff to the user, don't blow away the file.

## Common failure modes to avoid

- **Writing a generic project description.** The doc isn't a README. It exists to encode decisions that the code can't.
- **Listing every commit.** A timeline is not synthesis. The doc should compress hundreds of commits into a few dozen rules.
- **Treating partial migrations as bugs.** They're often deliberate — check the history before flagging.
- **Inventing conventions that don't exist in the history.** Every rule you state should map back to a commit, a comment, or a structural pattern in the current code.
- **Burying the inconsistency section.** It's the most valuable part. Don't put it under "Appendix".
