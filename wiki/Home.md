# hexo-tag-cloud

**English** · [简体中文](Home-zh-CN)

> A rotating 3D tag cloud for any Hexo theme. Popular tags are bigger, text is
> sharp on Retina screens, and one command adds it to your sidebar.

[**Live demo**](https://d0n9x1n.github.io/hexo-tag-cloud/) · [**npm**](https://www.npmjs.com/package/hexo-tag-cloud) · [**Source**](https://github.com/D0n9X1n/hexo-tag-cloud) · [**Releases**](https://github.com/D0n9X1n/hexo-tag-cloud/releases)

---

## What you get in v3.1

| | |
|---|---|
| **Weighted tags** | Tags with more posts are drawn larger, from 0.6× to 1.3× `textHeight`. |
| **Sharp on HiDPI** | The canvas draws at the screen's pixel ratio (up to 2×), so text stays crisp on Retina screens and wide sidebars. |
| **Scroll-friendly** | The mouse wheel scrolls the page, even with the pointer over the cloud. |
| **Any theme** | Built-in recipes for landscape, NexT, Butterfly and Fluid. `--target` covers any EJS, Nunjucks, Swig or Pug template. Inject mode needs no template edits. |
| **Safe installer** | Dry run by default. It writes one marked block and never overwrites your own edits. |
| **Non-ASCII tags** | A CJK font fallback stack and percent-encoded links handle Chinese, Japanese, Korean and Cyrillic tags. |
| **Sub-path sites** | Every URL respects Hexo's `root`, so `/blog/` deployments work. |
| **Claude Code skill** | Ask Claude Code to "add a tag cloud to my Hexo blog". It shows the diff and waits for your approval. |

---

## Find a guide

Start with [Installation](Installation). The sidebar uses the same groups as this list.

### User guide

- [Installation](Installation): install the plugin and add the cloud to your theme.
- [Customization](Customization): look up a `tag_cloud` option or its default.
- [AI-Skill Usage](AI-Skill-Usage): let Claude Code add the cloud for you.
- [Troubleshooting](Troubleshooting): fix a blank canvas, a 404 or an installer exit code.
- [FAQ](FAQ): short answers to common questions.
- [Migration: v2 → v3](Migration-v2-to-v3): upgrade from 2.x.

### Build and contribute

- [Contributing](Contributing): run the tests, keep the 100% coverage gate and cut a release.

## 60-second taste

```bash
npm install hexo-tag-cloud --save
npx hexo-tag-cloud install --apply   # built-in recipe for your theme
npx hexo clean && npx hexo generate && npx hexo server
```

```yaml
# _config.yml (optional)
tag_cloud:
  textColor: '#0a8eff'
  textHeight: 18
```

Open `http://localhost:4000/` → the sidebar shows a spinning ball of your tags →
move the pointer to steer it → click a tag to open its page.

## About this wiki

`wiki/` in the source repository is the only source of these pages.
`.github/workflows/publish-wiki.yml` copies it to the GitHub wiki on every
push to `master`. Edits made on the GitHub wiki are overwritten.
