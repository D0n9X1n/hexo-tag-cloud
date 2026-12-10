# hexo-tag-cloud

[English](Home) · **简体中文**

> 适用于任意 Hexo 主题的 3D 旋转标签云。文章越多的标签字越大，Retina 屏上文字清晰，
> 一条命令就能把它加到侧边栏。

[**在线演示**](https://d0n9x1n.github.io/hexo-tag-cloud/) · [**npm**](https://www.npmjs.com/package/hexo-tag-cloud) · [**源码**](https://github.com/D0n9X1n/hexo-tag-cloud) · [**Releases**](https://github.com/D0n9X1n/hexo-tag-cloud/releases)

---

## v3.1 的功能

| | |
|---|---|
| **按权重显示** | 文章越多的标签画得越大，范围是 `textHeight` 的 0.6 到 1.3 倍。 |
| **高清屏清晰** | 画布按屏幕像素比（最高 2 倍）绘制，在 Retina 屏和宽侧边栏上文字依然清晰。 |
| **不挡滚动** | 鼠标停在标签云上时，滚轮依然滚动页面。 |
| **任意主题** | 内置 landscape、NexT、Butterfly、Fluid 配方。`--target` 支持任意 EJS、Nunjucks、Swig、Pug 模板。注入模式无需改模板。 |
| **安全的安装器** | 默认只预览。只写入一个带标记的代码块，不会覆盖你自己的修改。 |
| **非 ASCII 标签** | CJK 后备字体栈和百分号编码的链接，支持中文、日文、韩文和西里尔字母标签。 |
| **子路径站点** | 所有 URL 都遵循 Hexo 的 `root`，部署在 `/blog/` 下也能用。 |
| **Claude Code skill** | 让 Claude Code「给我的 Hexo 博客加一个标签云」。它会先给你看 diff，等你同意后再写入。 |

---

## 查找指南

从 [安装](Installation-zh-CN) 开始。侧边栏的分组与下面相同。

### 用户手册

- [安装](Installation-zh-CN)：安装插件，并把标签云加到主题中。
- [自定义](Customization-zh-CN)：查找 `tag_cloud` 选项及其默认值。
- [AI Skill 使用](AI-Skill-Usage-zh-CN)：让 Claude Code 帮你添加标签云。
- [故障排查](Troubleshooting-zh-CN)：解决画布空白、404 或安装器退出码问题。
- [常见问题](FAQ-zh-CN)：常见问题的简短回答。
- [迁移指南：v2 → v3](Migration-v2-to-v3-zh-CN)：从 2.x 升级。

### 构建与贡献

- [参与贡献](Contributing-zh-CN)：运行测试，保持 100% 覆盖率门槛，发布新版本。

## 60 秒上手

```bash
npm install hexo-tag-cloud --save
npx hexo-tag-cloud install --apply   # 使用主题的内置配方
npx hexo clean && npx hexo generate && npx hexo server
```

```yaml
# _config.yml（可选）
tag_cloud:
  textColor: '#0a8eff'
  textHeight: 18
```

打开 `http://localhost:4000/` → 侧边栏出现一个旋转的标签球 →
移动鼠标控制方向 → 点击标签打开对应页面。

## 关于本 Wiki

源码仓库中的 `wiki/` 是这些页面的唯一来源。每次推送到 `master` 时，
`.github/workflows/publish-wiki.yml` 会把它复制到 GitHub Wiki。
在 GitHub Wiki 上的直接修改会被覆盖。
