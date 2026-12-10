# Contributing

**English** · [简体中文](Contributing-zh-CN)

Thanks for considering a contribution! This project is held to a strict
TDD bar (100 % c8 line/function/branch/statement coverage on the entire
covered surface, plus a Playwright e2e suite). All PRs must keep that bar.

## Setup

```bash
git clone https://github.com/D0n9X1n/hexo-tag-cloud.git
cd hexo-tag-cloud
npm install --no-audit --no-fund
```

Use Node.js 20 or 22. CI runs Node 20, and c8 crashes on Node 26.

## Running the test suite

```bash
npm run lint            # ESLint
npm run test:server     # node --test, c8 100/100/100/100 enforced
npm run test:e2e        # Playwright (chromium); runs `playwright install chromium` first
npm test                # all of the above (CI parity)
```

To run a single server test file:

```bash
node --test tests/server/render.test.js
```

To run a single e2e spec:

```bash
npx playwright test --config tests/e2e/playwright.config.js \
  tests/e2e/installer.spec.js
```

To run the demo locally:

```bash
cd demo && npm install && npx hexo clean && npx hexo generate && \
  npx hexo server
# then open http://localhost:4000/hexo-tag-cloud/
```

## Branch policy

- `master` is protected. Direct push is forbidden; all changes go through
  PRs.
- Feature branches: `feature/<short-description>`.
- Fix branches: `fix/<issue-number>-<short-description>`.
- Release branches: `release/<vX.Y.Z>` (rare; usually direct `vX.Y.Z`
  tag on master).

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/). Body wraps
at 72 columns. Sign off if required by your fork policy.

```
<type>(<scope>): <short summary>

<body explaining the why>

Co-authored-by: ...
```

Allowed types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`,
`ci`, `build`, `perf`. Scope is freeform but `lib`, `installer`, `cli`,
`docs`, `ci`, `e2e` are common.

## TDD gate (this is the law)

For any code change that affects coverage:

1. Write a failing test first.
2. Implement the minimum code to pass.
3. Run `npm run test:server` and confirm c8 reports 100/100/100/100.
4. Run `npm run lint` and confirm 0 errors.

PRs that lower coverage below 100 % will not merge until coverage is
restored. Use `/* c8 ignore next */` (NOT istanbul-style) only for truly
unreachable branches; document the reason inline.

## Pre-publish checks

`scripts.prepublishOnly` runs `npm run verify-pack`, which uses
`build/verify-pack.js` to assert the npm tarball contents are an exact
match to the allowlist (see `tests/server/build/verify-pack.test.js`).
Files outside the allowlist cause a publish abort.

If you add a new top-level file or directory that should ship in the
tarball, update `package.json#files`, the `ALLOWED_EXACT` /
`ALLOWED_PREFIXES` / `REQUIRED_PATHS` sets in `build/verify-pack.js`, and
re-run `npm run test:server` (the unit tests assert the universe).

## Release flow (maintainers only)

The pipeline mirrors SonicTerm's: tags are only accepted on CI-verified
`master` commits, and the GitHub Release notes are generated from the
commit range, so there is no CHANGELOG file to maintain.

1. Land all PRs for the release on `master`. Reference issues with
   `Fixes #N` / `Closes #N` in the PR or commit so they appear under
   **Resolved issues** in the release notes.
2. Bump `package.json#version` in a PR and merge it.
3. Wait for the **Tests** run on that exact `master` commit to pass.
4. Tag that commit and push the tag:
   ```bash
   git tag v3.1.0 && git push origin v3.1.0
   ```
5. `.github/workflows/release.yml` then:
   - **validate-release-tag** — the commit is on `master`, its exact Tests
     run succeeded, the tag matches `package.json`, the tarball passes
     `build/verify-pack.js`, and the release tooling tests pass;
   - **publish-npm** — publishes with provenance via OIDC trusted
     publishing (`latest`, or `next` for `-rc`/`-beta` tags);
   - **publish-github-release** — runs `scripts/release-notes.sh`, which
     lists issues proven closed by commits/PRs in the range
     (`scripts/release-issues.py`, revert-aware) and every commit since
     the previous tag;
   - **publish-github-packages** — mirrors the same version as
     `@d0n9x1n/hexo-tag-cloud`.

Preview the notes locally (needs `gh auth login` and full history):

```bash
bash scripts/release-notes.sh v3.1.0
```

## Wiki

`wiki/` is the only documentation folder and the only source of truth for the
GitHub wiki. Every push to `master` runs `.github/workflows/publish-wiki.yml`,
which validates the pages and mirrors every `wiki/*.md` file to the GitHub
wiki. Never edit the GitHub wiki directly: those edits are overwritten on the
next publish.

Every page has two files: English `wiki/<Page>.md` and Chinese
`wiki/<Page>-zh-CN.md`. Update both in the same change. Rules, enforced by
`python3 scripts/check-wiki.py` in CI:

- Each file starts with a language-switch link to its counterpart.
- `wiki/_Sidebar.md` is the one exception: it has no counterpart and holds both
  languages, an English `<details open>` block and a collapsed `简体中文` block.
  Each block links every page of its language, Home last. Add new pages to both blocks.
- Both files have the same heading structure.
- Pages link to other pages by bare page name (`Installation` from English
  pages, `Installation-zh-CN` from Chinese pages), never by `.md` path, and
  stay in their own language.
- `Home` and `Home-zh-CN` link to every page in their language.
- No subfolders: every page lives directly in `wiki/`.

## Reporting bugs

Open an issue with:

- Hexo version (`npx hexo version`).
- Your theme name + version.
- The contents of `_config.yml` `tag_cloud:` block (if any).
- Steps to reproduce.
- A failing test case if you can write one — even a sketch helps.

## License

By contributing you agree your contribution is licensed under the MIT
License (see `LICENSE`).
