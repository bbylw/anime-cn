# Anime.js

<p align="center">
  <img align="center" alt="Anime.js v5 编辑器 Logo 动画" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/images/animejs-v5-editor-logo.png" width="812">
</p>

<p align="center">
  <strong>
  <em>Anime.js</em> 是一个快速、多用途、轻量级的 Web 动画引擎，拥有简单而强大的 API 和可视化编辑器。<br>
  它可以作用于 CSS、SVG、HTML、WebGL、WebGPU 与 Canvas2D 对象。
  </strong>
</p>

<p align="center">
  <img alt="NPM Downloads" src="https://img.shields.io/npm/dm/animejs?style=flat-square&logo=npm">
  <img alt="jsDelivr hits (npm)" src="https://img.shields.io/jsdelivr/npm/hm/animejs?style=flat-square&logo=jsdeliver">
  <img alt="GitHub Sponsors" src="https://img.shields.io/github/sponsors/juliangarnier?style=flat-square&logo=github">
</p>

## 赞助商

Anime.js 完全免费，并且只有在赞助商的帮助下才得以实现。
请通过 <a target="_blank" href="https://github.com/sponsors/juliangarnier">GitHub Sponsors</a> 赞助我们，帮助项目持续健康发展。

### 铂金赞助商

<table>
  <tbody>
    <tr>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-large.png?v=200126" width="310">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-large.png?v=200126" width="310">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-large.png?v=200126" width="310">
        </a>
      </td>
    </tr>
  </tbody>
</table>

### 银色赞助商

<table>
  <tbody>
    <tr>
      <td>
        <a target="_blank" href="https://www.testmuai.com/?utm_medium=sponsor&utm_source=animejs">
          <picture>
            <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/testmu-ai-logomark.png?v=200126">
            <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/testmu-ai-logomark-dark.png?v=200126" width="141">
          </picture>
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-small.png?v=200126" width="141">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-small.png?v=200126" width="141">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-small.png?v=200126" width="141">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-small.png?v=200126" width="141">
        </a>
      </td>
      <td>
        <a target="_blank" href="https://github.com/sponsors/juliangarnier">
          <img align="center" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/sponsors/placeholder-small.png?v=200126" width="141">
        </a>
      </td>
    </tr>
  </tbody>
</table>

在此获得展示机会，请成为 <a target="_blank" href="https://github.com/sponsors/juliangarnier">GitHub 赞助者</a>。

## 用法

Anime.js 通过导入 ES 模块来使用：

<table>
<tr>
  <td>

```javascript
import { animate, stagger } from 'animejs';

animate('.square', {
  x: 320,
  rotate: { from: -180 },
  duration: 1250,
  delay: stagger(65, { from: 'center' }),
  ease: 'inOutQuint',
  loop: true,
  alternate: true,
});
```

  </td>
  <td>
    <img align="center" alt="Anime.js 代码示例" src="https://raw.githubusercontent.com/juliangarnier/anime/master/assets/images/usage-example-result.gif">
  </td>
</tr>
</table>

## 文档

完整文档请访问：<a target="_blank" href="https://animejs.com/documentation">这里</a>。

## 迁移指南

从 V4 迁移时，破坏性变更请查看 V5 <a target="_blank" href="https://github.com/juliangarnier/anime/releases">发布说明</a>。
从 V3 迁移时，请先按照 <a target="_blank" href="https://github.com/juliangarnier/anime/wiki/Migrating-from-v3-to-v4">V3 到 V4 迁移指南</a>操作。

## NPM 开发脚本

首先运行 `npm i` 安装所有必要的依赖包。
然后使用 `npm run <script>` 执行以下脚本：

| 脚本                     | 动作                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `dev`                    | 监听 `src/**/*.js` 的变更，将 ESM 与 CJS 模块打包到 `dist/modules/` 并在相邻目录生成类型声明                        |
| `build`                  | 将 ESM 与 CJS 模块打包到 `dist/modules/`，将 ESM 与 UMD 包打包到 `dist/bundles/`，并在 `dist/modules/` 生成类型声明 |
| `test`                   | 先构建，再运行类型检查、Node 与浏览器测试套件                                                                       |
| `test:browser`           | 启动本地服务器并运行所有浏览器相关测试                                                                              |
| `test:headless`          | 在无头 Chrome 中运行浏览器测试套件并报告通过 / 失败                                                                 |
| `test:node`              | 启动 Node 相关测试                                                                                                  |
| `typecheck`              | 检查源码、测试与示例的类型                                                                                          |
| `open:examples`          | 启动本地服务器浏览所有示例；示例基于 `dist/modules/` 运行，请同时运行 `dev`                                         |
| `open:examples:editor`   | 启动本地服务器，在 Anime.js 编辑器中浏览示例                                                                        |
| `open:playground`        | 启动本地服务器浏览测试 playground 页面，请同时运行 `dev`                                                            |
| `open:playground:editor` | 在 Anime.js 编辑器中启动测试 playground 页面                                                                        |

## 本站开发

本站是 Anime.js 5 中文体验站，使用 Vite+ 1.8、pnpm 12、TypeScript 7、Tailwind CSS 4 与 Anime.js 5 构建。

```bash
pnpm install
pnpm dev
pnpm check
pnpm test
pnpm build
```

构建产物输出到 `dist/`。推送到 `main` 后，GitHub Actions 会自动构建并部署到 GitHub Pages。

© [Julian Garnier](http://juliangarnier.com) | <a target="_blank" href="https://github.com/juliangarnier/anime/blob/master/LICENSE.md">MIT 许可协议</a>

---

> 本文档汉化自 <https://github.com/juliangarnier/anime>
