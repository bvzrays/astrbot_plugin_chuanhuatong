# 插件开发与 AstrBot WebUI 视图

本插件的可视化视图按 AstrBot 插件可视化视图规范组织。规范参考 [AstrBot 插件可视化视图文档](https://astrbot-docs.ciallo.de/dev/star/guides/plugin-pages.html)。AstrBot 通过 `views/<view_name>/index.html` 发现页面，并在插件详情页提供入口。多语言标题放在 `.astrbot-plugin/i18n/<locale>.json` 的 `views.<view_name>` 字段中。

## 当前布局编辑器接入方式

`views/layout-editor/` 是 AstrBot 托管的完整布局编辑器页面。前端通过 AstrBot 插件视图 bridge 调用插件 API。现有 aiohttp handlers 继续负责业务逻辑，但只监听回环地址和系统分配的临时端口，由插件 API 在服务端转发请求。浏览器不直接连接该服务，也无需配置端口或 Token。

插件视图 API 由 AstrBot Dashboard 会话鉴权。Docker 和云服务器只需按 AstrBot 自身要求开放 WebUI，无需给插件编辑器额外开放端口。

## 关键文件

- `views/layout-editor/index.html`：AstrBot 插件视图编辑器页面。
- `views/layout-editor/bridge-proxy.js`：将现有前端请求转发到 AstrBot 插件视图 bridge。
- `views/layout-editor/app.js`：布局编辑器前端。
- `.astrbot-plugin/i18n/zh-CN.json` 和 `en-US.json`：视图标题和描述。
- `mixin_webui.py`：布局 API 路由，以及仅供服务端代理使用的本地 aiohttp handlers。

## 验证步骤

1. 在当前 AstrBot 版本中启用或重载插件。
2. 打开插件详情页，确认 `传话筒布局编辑器` 视图入口存在。
3. 检查配置、预设、预览、上传、字体和背景读取都通过 AstrBot 插件视图 bridge 工作。
4. 确认浏览器没有对插件自身端口的请求。

编辑器业务仍由原有 aiohttp handlers 处理，AstrBot `context.register_web_api()` 为插件视图提供受认证的 bridge 入口。文件类操作也通过 bridge 安全转发。

## 在线内置资源

内置字体和默认背景作为 `v2.6.0` GitHub Release 附件分发，不进入插件源码包。`mixin_assets.py` 按需下载单个资源到插件数据目录，并校验固定 SHA-256。文件名到 Release 资产名的映射必须与 `v2.6.0` 附件保持一致。新增或替换资源时，更新映射和校验值，并在创建 Release 前验证各资源哈希。
