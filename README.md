# Git Log Context Harvesting

A case study in deriving codebase context — conventions, abstractions, naming, decisions, dead-ends — from a project's **git history**, then encoding the workflow as a reusable skill.

## The question

When an AI coding agent joins a codebase, what does it know? It can read every file. It can run `grep`. It can see types and tests. But it cannot tell which patterns were chosen on purpose and which are mid-migration. It cannot tell which features were tried and pulled out, and why. It cannot tell when an inconsistency is intentional and when it is debt.

The git log knows all of this. The question this repo explores: can we systematically extract that signal and hand it to the next agent?

## What's in this repo

The repo is a single fabricated example: **GameNight**, a small Express + TypeScript service for tracking board game sessions. It has ~360 commits that encode the kind of history a real project accumulates over months or years:

- A working backbone (games, players, sessions, ratings, tags, auth, tournaments).
- **Two large features added then ripped out** — a notifications subsystem and a recommender service — each with the original commit messages explaining why they came and went.
- **A library churn** — winston was tried as the logger and then reverted because the deps were too heavy.
- **A failed cache** — `statsCache` was added, then dropped because invalidation was leaking into every write site.
- **Partial migrations** — a `parseId` helper, zod schemas, and `useCase` extraction are each applied to *some* resources and not others. On purpose, in mid-flight.
- **Deliberate heterogeneity** — store implementations vary (class / object literal / plain functions) because each was idiomatic when written and normalising would be churn.
- **Real bugs and the lessons from them** — a route-order shadowing fix; an ID-collision fix after a delete.

The artifact is the history, not the application. The Express service is just a vehicle for the patterns to live in.

## What we derived

[`CLAUDE.md`](./CLAUDE.md) is the output. It is the codebase context an AI agent would otherwise have to ask for, sitting in the file Claude Code auto-loads at the start of a session.

The structure (in priority order):

| Section                       | Why it earns its place                                                       |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Domain vocabulary             | One table, prevents an enormous class of bad-rename suggestions              |
| Resource layers               | Shows which resources have which layers; the asymmetry is the signal        |
| Cross-cutting patterns        | One short paragraph each: auth, IDs, validation, errors, events, logging   |
| **Intentional inconsistencies** | The single highest-value section. Each row maps to a specific commit       |
| **In-progress migrations**     | What *not* to blanket-finish without confirming                             |
| **Removed concepts**           | Quote the reason from history; do not reintroduce                           |
| Concrete lessons               | Bugs that recurred or could recur                                           |
| "If you are about to…"         | Practical cookbook mapping common intents to the right convention           |

The first five sections are the ones that change Claude's behaviour. The rest is supporting context.

## How we did it

[`SKILL.md`](./SKILL.md) is the workflow encoded as a Claude Code skill. It walks an agent through ten analysis steps:

1. Establish basic shape (size, age, language).
2. Find what's been removed (`--diff-filter=D`, plus `drop:` / `revert:` in messages).
3. Find churn hotspots.
4. Derive the commit-message convention.
5. Inventory layers; note asymmetry between resources.
6. Find heterogeneous patterns and disambiguate intentional vs in-progress.
7. Scan in-code TODOs, NOTEs, and `@deprecated` markers.
8. Derive the domain vocabulary from types and consistent commit-message wording.
9. Mine `fix:` commits for embedded lessons.
10. Cross-check against the current code before writing.

The skill also defines the document structure, voice rules, and what *not* to include (no API endpoint lists, no generic best-practices boilerplate, no inventions ungrounded in history).

## Use the skill on your own repo

Drop the skill into Claude Code:

```sh
mkdir -p ~/.claude/skills/derive-claude-context
cp SKILL.md ~/.claude/skills/derive-claude-context/SKILL.md
```

Then in any repo:

```
/derive-claude-context
```

Or just say "generate a CLAUDE.md from the git history" and the skill should activate.

If a `CLAUDE.md` already exists, the skill's refresh workflow scopes its analysis to commits since the file was last touched and surfaces a diff rather than a rewrite.

## Why this matters

Most agent context today is either generic boilerplate or stale snapshots. A `CLAUDE.md` derived from real history captures the durable signal: the decisions that survived, the experiments that didn't, the boundaries between resources, the words the team chose. That signal is what stops an agent from confidently rewriting code that was deliberately left as-is.

The cheapest place to find that signal is the place every project already maintains: the commit log.

## Files of interest

- [`CLAUDE.md`](./CLAUDE.md) — the derived context document for the GameNight artifact.
- [`SKILL.md`](./SKILL.md) — the skill that encodes the analysis workflow.
- `src/` — the GameNight Express service (the artifact).
- `data/` — JSON-backed seed data for GameNight.

To explore the artifact's history directly:

```sh
git log --oneline | wc -l                                # total commits
git log --pretty=format: --diff-filter=D --name-only \
  | grep -v '^$' | sort -u                               # what was removed
git log --pretty=format: --name-only \
  | grep -v '^$' | sort | uniq -c | sort -rn | head     # churn hotspots
```

The same commands the skill uses.
