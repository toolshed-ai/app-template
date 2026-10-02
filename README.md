# <Tool Name>

**What it is:** <one-paragraph plain-English description>

**Status:** New -- built from `toolshed-ai/app-template` (the full tool template).

## Start a new tool from this template

Use the **New Tool** tile on your marketplace (or run
`C:\gd-ai\github\toolshed-ai\marketplace-template\scripts\new-tool.ps1`)
and pick this template. It makes the repo on GitHub, clones it into your tools
folder, writes `toolshed.json`, deploys the site, and opens Add tool on the
marketplace filled in. Then:

1. Ask Claude to read `CLAUDE.md` and fill in what the tool is.
2. Scope it in `docs/requirements.md`; Claude builds.

## Deploy a change

```
& "C:\gd-ai\github\toolshed-ai\marketplace-template\scripts\deploy-tool.ps1" -Slug <marketplace> -Tool <short-name> -Source "<this folder>"
```

## Where the code lives

- GitHub `toolshed-ai/<repo-name>`, branch `main` -- the source of truth.
- Local working copy in your tools folder. No OneDrive copies.

## Quick links

- What it should do -> `docs/requirements.md`
- How it is wired -> `docs/architecture.md`
- Instructions for Claude -> `CLAUDE.md`
- How the marketplace knows it -> `toolshed.json`
