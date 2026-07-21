# Basic Auth Fill

一个基于 React、Vite、TypeScript 和 Chrome Manifest V3 的扩展。它按 URL 通配符匹配 HTTP Basic Auth 请求并自动提交对应凭据。

## 开发与安装

```bash
npm install
npm run build
```

然后打开 `chrome://extensions`，启用“开发者模式”，点击“加载已解压的扩展程序”，选择项目中的 `dist` 目录。点击扩展图标即可打开配置页。

## 打包插件

```bash
npm run package
```

该命令会先重新构建扩展，再生成 `release/basic-auth-fill-v<版本号>.zip`。ZIP 根目录直接包含 `manifest.json`，可以用于分发或上传 Chrome Web Store。

## 发布 Release

推送版本标签后，GitHub Actions 会自动构建、校验并创建带 ZIP 附件的 GitHub Release：

```bash
git tag v0.1.0
git push origin v0.1.0
```

也可以在 GitHub Actions 页面手动运行工作流，仅生成可下载的构建 Artifact。

规则示例：`https://*.example.com/*`。规则按列表顺序匹配，首个启用且匹配的规则生效。

## 安全说明

凭据保存在 `chrome.storage.local`，不会由本扩展上传，但它们并非操作系统级加密保险箱。请仅在可信设备上使用，并尽量限制规则的协议、域名和路径。Basic Auth 应始终配合 HTTPS 使用。
