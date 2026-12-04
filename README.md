# HybridTracesNext

> 下一站，赴你所想，定制你的专属旅途。

HybridTracesNext 是一个面向跨设备浏览的 AI 旅行规划与城市灵感探索 Web 项目。它把目的地发现、路线规划、行程收藏和城市故事放进一个沉浸式的旅行入口，帮助用户从一个想法开始，快速形成可执行的旅程。

## 产品介绍

### 用户价值

- **从灵感到行程**：从热门目的地、城市卡片或个人偏好进入规划流程。
- **按偏好定制**：结合预算、天数、兴趣和出行方式组织路线建议。
- **城市探索**：浏览城市风光、代表性景点和实用参考信息。
- **随时收藏**：将生成的计划保存在当前设备，方便回看和继续调整。
- **跨设备体验**：响应式布局适配桌面、平板和移动端，并支持触控、鼠标和键盘交互。

### 核心体验

- 电影感首页背景与流动式动效
- 城市目的地轮播和探索卡片
- 行程规划表单与可读的路线结果
- 城市故事、地图地点和交通参考链接
- 收藏夹与本地历史记录
- 尊重系统“减少动态效果”偏好

## 技术概览

- 原生 HTML、CSS 和 JavaScript
- React 19、React DOM、OGL、GSAP
- esbuild 生产构建
- WebP 城市图片与本地视频资源
- 可选调用 OpenAI Responses API 生成旅行规划
- 可选调用 OpenStreetMap、Open-Meteo 和高德地图公开链接获取参考信息

## 本地运行

这是一个可直接部署的静态站点。将仓库根目录作为网站根目录提供服务即可。

```bash
npx serve .
```

生产资源位于 `performance/`，首页入口是 `index.html`。

## OpenAI 配置

行程规划支持在页面中输入用户自己的 OpenAI API Key。密钥只在当前浏览器会话中使用，并由浏览器直接发送到 OpenAI。部署者无需在仓库中配置密钥，也不应将密钥提交到 Git。

## 部署

可部署到 GitHub Pages、Cloudflare Pages、Netlify、Vercel 静态托管或任意支持静态文件的 Web 服务器。将仓库根目录设置为发布目录即可。

## 隐私

请阅读 [隐私说明](PRIVACY.md)。

## 项目状态

当前仓库包含可直接发布的前端构建产物。实时服务、第三方接口可用性和不同浏览器下的视觉差异取决于部署环境与外部服务状态。

## English

HybridTracesNext is a responsive AI travel-planning and city-discovery web experience. It combines destination inspiration, preference-based itinerary planning, city stories, saved plans, and immersive motion design in a static-first frontend that can be deployed to any static hosting provider.
