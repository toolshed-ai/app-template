# <Tool Name>

**What it is:** <one-paragraph plain-English description>

**Status:** New -- built from the full tool template.

## Start a new tool from this template

Use the **New Tool** tile on your marketplace and pick this template. It makes
the repo in your company's GitHub, writes `toolshed.json`, builds the site and
adds the tile. Then clone the repo to your PC and:

1. Ask Claude to read `CLAUDE.md` and fill in what the tool is.
2. Scope it in `docs/requirements.md`; Claude builds.

## Deploy a change

Commit and push to `main`. GitHub Actions deploys it in a
couple of minutes -- watch it under the repo's **Actions** tab.

## Where the code lives

- GitHub `<your-org>/<repo-name>`, branch `main` -- the source of truth.
- Local working copy in your tools folder. No OneDrive copies.

## Quick links

- What it should do -> `docs/requirements.md`
- How it is wired -> `docs/architecture.md`
- Instructions for Claude -> `CLAUDE.md`
- How the marketplace knows it -> `toolshed.json`
