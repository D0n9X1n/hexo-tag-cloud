# hexo-tag-cloud

[![GitHub release](https://img.shields.io/github/v/release/D0n9X1n/hexo-tag-cloud)](https://github.com/D0n9X1n/hexo-tag-cloud/releases)
[![npm version](https://img.shields.io/npm/v/hexo-tag-cloud)](https://www.npmjs.com/package/hexo-tag-cloud)
[![Monthly npm downloads](https://img.shields.io/npm/dm/hexo-tag-cloud)](https://www.npmjs.com/package/hexo-tag-cloud)
[![Tests on master](https://github.com/D0n9X1n/hexo-tag-cloud/actions/workflows/test.yml/badge.svg?branch=master)](https://github.com/D0n9X1n/hexo-tag-cloud/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/npm/l/hexo-tag-cloud)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/LICENSE)
[![Verify npm provenance](https://img.shields.io/badge/npm%20provenance-verify-blue)](https://www.npmjs.com/package/hexo-tag-cloud#provenance)

[![Supported Node.js versions](https://img.shields.io/node/v/hexo-tag-cloud?label=Node.js)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/package.json)
[![Supported Hexo versions](https://img.shields.io/npm/dependency-version/hexo-tag-cloud/peer/hexo?label=Hexo)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/package.json)
[![Server coverage gate: 100%](https://img.shields.io/badge/server%20coverage%20gate-100%25-brightgreen)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Contributing)
[![Works with any theme](https://img.shields.io/badge/themes-any-blue)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-d97757)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/AI-Skill-Usage)
[![Live demo](https://img.shields.io/badge/demo-online-brightgreen)](https://d0n9x1n.github.io/hexo-tag-cloud/)

Give your Hexo blog a rotating 3D ball of tags. Tags with more posts are bigger,
text stays sharp on Retina screens, and readers click a tag to open its page. It
works with any theme, and one command adds it to your sidebar.

**[See it spin](https://d0n9x1n.github.io/hexo-tag-cloud/)** · [Read the guide](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation) · [简体中文](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/README.ZH.md)

[![The tag cloud in v3.1.0 (blurry, crowded) and in v3.1.1 (weighted tags, sharp text)](https://raw.githubusercontent.com/D0n9X1n/hexo-tag-cloud/master/assets/readme/hero.webp)](https://d0n9x1n.github.io/hexo-tag-cloud/)

## Add the cloud to your blog

From your Hexo site directory (Node.js 18+, Hexo 5+):

```sh
npm install hexo-tag-cloud --save
npx hexo-tag-cloud install           # preview the change to your theme
npx hexo-tag-cloud install --apply   # write it
npx hexo clean && npx hexo generate && npx hexo server
```

Open `http://localhost:4000/`. The ball sits in your sidebar.

`install` has built-in recipes for **landscape, NexT, Butterfly and Fluid**. It
writes one marked block and never overwrites your own edits. For any other theme,
pick a template with `--target`, or skip template edits with inject mode:

```yaml
# _config.yml
tag_cloud:
  inject: true
```

## AI-assisted install

Let Claude Code do it. Copy the skill once:

```sh
npx hexo-tag-cloud install-skill
```

Then ask Claude Code to *"add a tag cloud to my Hexo blog"*. It finds your theme,
picks a recipe, a `--target` template or inject mode, and shows you the diff. It
writes nothing until you approve. [AI-Skill Usage →](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/AI-Skill-Usage)

## How to Use

Three ways in. Each install command is a dry run until you add `--apply`.

| path | command | edits theme files | works with |
|---|---|---|---|
| Built-in recipe | `npx hexo-tag-cloud install` | one managed block | landscape, NexT, Butterfly, Fluid |
| Any template | `npx hexo-tag-cloud install --target <file> --before "</aside>"` | one managed block | any `.ejs` / `.njk` / `.nunjucks` / `.swig` / `.pug` / `.jade` template |
| Inject mode | `tag_cloud.inject: true` in `_config.yml` | none | every theme, including Icarus |

Run `npx hexo-tag-cloud inspect` to list your theme's templates, most sidebar-like
first. Every flag and exit code is in [Installation](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation).

## Customize

All options are optional. These are the defaults:

```yaml
# _config.yml
tag_cloud:
  textFont: 'Helvetica'      # one family gets a CJK fallback stack appended
  textColor: '#333'
  textHeight: 15             # px; tags are drawn 0.6x-1.3x this, by post count
  outlineColor: '#E2E1C1'    # box around the tag under the pointer
  maxSpeed: 0.03             # rotation speed; smaller is slower
  pauseOnSelected: true      # stop spinning while a tag is under the pointer
```

[Every option, with recipes →](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Customization)

**[Browse the wiki](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Home)** · [FAQ](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/FAQ) · [Troubleshooting](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Troubleshooting) · [Upgrade from 2.x](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Migration-v2-to-v3)

[Report an issue](https://github.com/D0n9X1n/hexo-tag-cloud/issues) · [Contribute](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Contributing) · [MIT license](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/LICENSE) · Drawn by [TagCanvas](https://www.goat1000.com/tagcanvas.php) by Graham Breach.
