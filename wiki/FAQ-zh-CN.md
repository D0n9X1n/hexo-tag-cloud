# 常见问题

[English](FAQ) · **简体中文**

常见问题的简短回答。报错和构建失败请看 [故障排查](Troubleshooting-zh-CN)。

## 我的主题能用吗？

能。每个主题都能用以下三种安装方式之一：

- **内置配方**：landscape、NexT、Butterfly、Fluid。
- **`--target <file>`**：任意 `.ejs`、`.njk`、`.nunjucks`、`.swig`、`.pug` 或 `.jade` 模板。
- **注入模式**（`tag_cloud.inject: true`）：所有主题，包括 Icarus 这类 JSX 主题。

见 [安装](Installation-zh-CN)。

## 为什么有些标签比别的大？

文章越多的标签画得越大。Hexo 的 `tagcloud()` 辅助函数按文章数给每个标签
10 到 20px 的字号，标签云把它映射为 `textHeight` 的 0.6 到 1.3 倍。
注入模式在构建时计算同样的字号。所有标签文章数相同时，字号也相同。
`textHeight` 小于 10 时也不启用权重。

## 能关闭按权重显示吗？

没有对应的配置项。权重取决于画布内链接的字号。使用模板安装时，
可以在主题里调用 `tagcloud({ min_font: 15, max_font: 15 })`，让所有标签字号相同。

## 在 Retina 屏上文字清晰吗？

清晰，前提是 CSS 设置了画布宽度（默认的 `style="width: 100%;"` 就是）。这时画布按屏幕像素比
（最高 2 倍）绘制。画布在页面上的大小不变，只是绘制分辨率变高。

## 标签云会挡住页面滚动吗？

不会。鼠标停在标签云上时，滚轮依然滚动页面。

## 如何修改颜色、大小或速度？

使用 `_config.yml` 中的 `tag_cloud:` 配置块。见 [自定义](Customization-zh-CN)。

```yaml
tag_cloud:
  textColor: '#0a8eff'
  textHeight: 18
  maxSpeed: 0.04
```

## 站点部署在子路径下能用吗？

能。所有脚本和标签 URL 都经过 Hexo 的 `root`，所以 `root: /blog/` 可以正常使用。

## Claude Code 能帮我安装吗？

能。运行 `npx hexo-tag-cloud install-skill`，然后让 Claude Code「给我的 Hexo 博客加一个标签云」。
见 [AI Skill 使用](AI-Skill-Usage-zh-CN)。

## 这个仓库提供 Claude Code 插件吗？

不提供。它只提供一个 skill 文件 `skills/hexo-tag-cloud/SKILL.md`，复制到你的 skills 目录即可。

## 如何从 2.x 升级？

见 [迁移指南：v2 → v3](Migration-v2-to-v3-zh-CN)。你的 `tag_cloud:` 配置无需修改。
