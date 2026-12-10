# hexo-tag-cloud

[![GitHub 版本](https://img.shields.io/github/v/release/D0n9X1n/hexo-tag-cloud)](https://github.com/D0n9X1n/hexo-tag-cloud/releases)
[![npm 版本](https://img.shields.io/npm/v/hexo-tag-cloud)](https://www.npmjs.com/package/hexo-tag-cloud)
[![npm 月下载量](https://img.shields.io/npm/dm/hexo-tag-cloud)](https://www.npmjs.com/package/hexo-tag-cloud)
[![master 分支测试](https://github.com/D0n9X1n/hexo-tag-cloud/actions/workflows/test.yml/badge.svg?branch=master)](https://github.com/D0n9X1n/hexo-tag-cloud/actions/workflows/test.yml)
[![MIT 许可证](https://img.shields.io/npm/l/hexo-tag-cloud)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/LICENSE)
[![验证 npm 来源证明](https://img.shields.io/badge/npm%20provenance-verify-blue)](https://www.npmjs.com/package/hexo-tag-cloud#provenance)

[![支持的 Node.js 版本](https://img.shields.io/node/v/hexo-tag-cloud?label=Node.js)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/package.json)
[![支持的 Hexo 版本](https://img.shields.io/npm/dependency-version/hexo-tag-cloud/peer/hexo?label=Hexo)](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/package.json)
[![服务端覆盖率门槛 100%](https://img.shields.io/badge/server%20coverage%20gate-100%25-brightgreen)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Contributing-zh-CN)
[![适用于任意主题](https://img.shields.io/badge/themes-any-blue)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation-zh-CN)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-d97757)](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/AI-Skill-Usage-zh-CN)
[![在线演示](https://img.shields.io/badge/demo-online-brightgreen)](https://d0n9x1n.github.io/hexo-tag-cloud/)

给你的 Hexo 博客加一个旋转的 3D 标签球。文章越多的标签字越大，Retina 屏上文字依然清晰，
读者点击标签即可打开对应页面。适用于任意主题，一条命令就能加到侧边栏。

**[看看效果](https://d0n9x1n.github.io/hexo-tag-cloud/)** · [阅读指南](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation-zh-CN) · [English](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/README.md)

[![v3.1.0（模糊、拥挤）与 v3.1.1（按权重显示、文字清晰）的标签云对比](https://raw.githubusercontent.com/D0n9X1n/hexo-tag-cloud/master/assets/readme/hero.webp)](https://d0n9x1n.github.io/hexo-tag-cloud/)

## 把标签云加到博客

在 Hexo 站点目录下运行（Node.js 18+，Hexo 5+）：

```sh
npm install hexo-tag-cloud --save
npx hexo-tag-cloud install           # 预览对主题的修改
npx hexo-tag-cloud install --apply   # 写入修改
npx hexo clean && npx hexo generate && npx hexo server
```

打开 `http://localhost:4000/`，标签球就在侧边栏里。

`install` 内置 **landscape、NexT、Butterfly、Fluid** 的配方。它只写入一个带标记的代码块，
不会覆盖你自己的修改。其他主题可以用 `--target` 指定模板，或者用注入模式，完全不改模板：

```yaml
# _config.yml
tag_cloud:
  inject: true
```

## AI 辅助安装

让 Claude Code 来做。先复制一次 skill：

```sh
npx hexo-tag-cloud install-skill
```

然后让 Claude Code「给我的 Hexo 博客加一个标签云」。它会找到你的主题，选择内置配方、
`--target` 模板或注入模式，并给你看 diff。你同意之前，它不会写入任何内容。
[AI Skill 使用 →](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/AI-Skill-Usage-zh-CN)

## 如何使用

三种方式。不加 `--apply` 时，所有安装命令都只是预览。

| 方式 | 命令 | 是否修改主题文件 | 适用范围 |
|---|---|---|---|
| 内置配方 | `npx hexo-tag-cloud install` | 写入一个受管代码块 | landscape、NexT、Butterfly、Fluid |
| 任意模板 | `npx hexo-tag-cloud install --target <file> --before "</aside>"` | 写入一个受管代码块 | 任意 `.ejs` / `.njk` / `.nunjucks` / `.swig` / `.pug` / `.jade` 模板 |
| 注入模式 | 在 `_config.yml` 中设置 `tag_cloud.inject: true` | 不修改 | 所有主题，包括 Icarus |

运行 `npx hexo-tag-cloud inspect` 可以列出主题的模板，最像侧边栏的排在最前。
所有参数和退出码见 [安装](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Installation-zh-CN)。

## 自定义

所有选项都是可选的。以下是默认值：

```yaml
# _config.yml
tag_cloud:
  textFont: 'Helvetica'      # 只写一个字体时，会自动追加 CJK 后备字体栈
  textColor: '#333'
  textHeight: 15             # 单位 px；标签按文章数画成它的 0.6 到 1.3 倍
  outlineColor: '#E2E1C1'    # 鼠标所指标签的外框颜色
  maxSpeed: 0.03             # 旋转速度，越小越慢
  pauseOnSelected: true      # 鼠标停在标签上时暂停旋转
```

[全部选项和示例 →](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Customization-zh-CN)

**[浏览中文 Wiki](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Home-zh-CN)** · [常见问题](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/FAQ-zh-CN) · [故障排查](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Troubleshooting-zh-CN) · [从 2.x 升级](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Migration-v2-to-v3-zh-CN)

[提交 issue](https://github.com/D0n9X1n/hexo-tag-cloud/issues) · [参与贡献](https://github.com/D0n9X1n/hexo-tag-cloud/wiki/Contributing-zh-CN) · [MIT 许可证](https://github.com/D0n9X1n/hexo-tag-cloud/blob/master/LICENSE) · 由 Graham Breach 的 [TagCanvas](https://www.goat1000.com/tagcanvas.php) 绘制。
