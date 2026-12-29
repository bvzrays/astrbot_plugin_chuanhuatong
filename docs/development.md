# 插件开发与 AstrBot WebUI 视图

本插件的可视化视图按 AstrBot 插件可视化视图规范组织。规范参考 [AstrBot 插件可视化视图文档](https://astrbot-docs.ciallo.de/dev/star/guides/plugin-pages.html)。AstrBot 通过 `views/<view_name>/index.html` 发现页面，并在插件详情页提供入口。多语言标题放在 `.astrbot-plugin/i18n/<locale>.json` 的 `views.<view_name>` 字段中。

## 当前布局编辑器接入方式

`views/layout-editor/` 是 AstrBot 侧边栏中的入口页。它嵌入插件已有的独立编辑器服务，避免复制或重写已经成熟的布局编辑、预设、素材上传和预览逻辑。入口页默认连接当前 AstrBot 主机的 `18765` 端口。若插件配置中修改了 `webui_port`，可在入口页切换端口。配置 `webui_token` 时，在入口页输入相同 Token。

入口页不会持久化端口和 Token。该 Token 会作为查询参数发送到独立 WebUI，因此应只在可信的 AstrBot 管理员浏览器中使用。公网或云服务器部署时必须配置强 Token，并使用 HTTPS 反向代理。HTTPS 页面嵌入 HTTP 服务可能被浏览器的混合内容策略拦截，可使用新窗口入口，或为独立 WebUI 配置 HTTPS。

## 关键文件

- `views/layout-editor/index.html`：AstrBot 插件视图入口。
- `views/layout-editor/app.js`：连接已有 WebUI 服务的轻量客户端。
- `.astrbot-plugin/i18n/zh-CN.json` 和 `en-US.json`：视图标题和描述。
- `mixin_webui.py`：独立 WebUI 的路由、认证和 API 生命周期。

## 验证步骤

1. 在当前 AstrBot 版本中启用或重载插件。
2. 打开插件详情页，确认 `传话筒布局编辑器` 视图入口存在。
3. 确认 `webui_enabled` 已启用，并使用配置的端口和 Token 连接。
4. 检查布局读取、保存、预设和预览等现有功能仍由独立编辑器提供。

本插件侧边栏入口目前是受 AstrBot 管理的视图壳层，编辑器的数据请求仍由插件独立 WebUI 服务处理。未来若将后端迁移到 AstrBot `context.register_web_api()` 与 view bridge，应同时迁移所有 JSON、文件、预览和上传接口，并为资源访问及鉴权补充测试。

## 在线内置资源

内置字体和默认背景作为 `v2.6.0` GitHub Release 附件分发，不进入插件源码包。`mixin_assets.py` 按需下载单个资源到插件数据目录，并校验固定 SHA-256。文件名到 Release 资产名的映射必须与 `v2.6.0` 附件保持一致。新增或替换资源时，更新映射和校验值，并在创建 Release 前验证各资源哈希。
