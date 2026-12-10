# FAQ

**English** · [简体中文](FAQ-zh-CN)

Short answers to common questions. For error messages and broken builds, see
[Troubleshooting](Troubleshooting).

## Does it work with my theme?

Yes. Every theme works with one of the three install paths:

- **Built-in recipe** for landscape, NexT, Butterfly and Fluid.
- **`--target <file>`** for any `.ejs`, `.njk`, `.nunjucks`, `.swig`, `.pug` or `.jade` template.
- **Inject mode** (`tag_cloud.inject: true`) for every theme, including JSX themes such as Icarus.

See [Installation](Installation).

## Why are some tags bigger than others?

Tags with more posts are drawn larger. Hexo's `tagcloud()` helper gives each tag
a font size from 10 to 20px by post count, and the cloud maps that to 0.6× to
1.3× your `textHeight`. Inject mode computes the same sizes at build time.
When every tag has the same number of posts, all tags share one size.
Weighting is also off when `textHeight` is below 10.

## Can I turn tag weighting off?

Not with an option. Weighting follows the font sizes in the canvas links.
With a template install you can call `tagcloud({ min_font: 15, max_font: 15 })`
in your theme so that every tag gets the same size.

## Why does the text look sharper than in 3.1.0?

Since 3.1.1 the canvas draws at the screen's pixel ratio, up to 2×. The
canvas keeps its size on the page; only its drawing resolution changes.

## Does the cloud stop the page from scrolling?

No. Since 3.1.1 the mouse wheel scrolls the page, even with the pointer over the
cloud. Earlier versions caught wheel events over the canvas.

## How do I change the colours, size or speed?

Use the `tag_cloud:` block in `_config.yml`. See [Customization](Customization).

```yaml
tag_cloud:
  textColor: '#0a8eff'
  textHeight: 18
  maxSpeed: 0.04
```

## Does it work when my site lives under a sub-path?

Yes. All script and tag URLs go through Hexo's `root`, so `root: /blog/` works.

## Can Claude Code install it for me?

Yes. Run `npx hexo-tag-cloud install-skill`, then ask Claude Code to "add a tag
cloud to my Hexo blog". See [AI-Skill Usage](AI-Skill-Usage).

## Does this repository ship a Claude Code plugin?

No. It ships one skill file, `skills/hexo-tag-cloud/SKILL.md`, that you copy into
your skills folder.

## How do I upgrade from 2.x?

See [Migration: v2 → v3](Migration-v2-to-v3). Your `tag_cloud:` options keep working.
