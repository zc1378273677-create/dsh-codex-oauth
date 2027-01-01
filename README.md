# dsh-codex-oauth · DeepSeek Harness 的 Codex 登录与额度监控

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DSH%20tested-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

中文 | [English](README.en.md) · [更新记录](CHANGELOG.md) · [安装指南](INSTALL.md) · [安全说明](SECURITY.md)

> **感谢原作者 [Liuqh233（@callqh）](https://github.com/callqh) 开源 [dsh-codex-oauth](https://github.com/callqh/dsh-codex-oauth)。** 登录卡片、浏览器与设备码授权入口、未登录截图和早期集成验证均来自[上游 v0.1.1](https://github.com/callqh/dsh-codex-oauth/commit/3a6d3fe)。本分支由 [zc1378273677-create](https://github.com/zc1378273677-create) 独立维护，沿用原作的 MIT 许可，不代表上游、OpenAI 或 DeepSeek。

用 ChatGPT Plus / Pro 订阅登录 Codex，无需填写 API Key。本分支在原有登录功能上增加了额度圆环、重置倒计时、可选配色和连接测试。凭证仍由 Harness 与 pi-ai 保存和刷新。

## 0.2.0 更新了什么？

返回「设置 → Codex 登录」时，旧授权提示不会再弹出浏览器。只有主动发起浏览器登录，插件才会尝试打开一次授权页。若浏览器拦截弹窗，仍可点击或复制链接。

[从 quota.1 开始的每次更新与回退](CHANGELOG.md) · [对比 quota.6 与 0.2.0](https://github.com/zc1378273677-create/dsh-codex-oauth/compare/v0.1.2-quota.6...v0.2.0)

## 快速安装（免 Git）

### 让 Agent 安装（推荐）

点击代码块右上角的复制按钮，**把下面这句话粘贴给 DeepSeek Harness 里的 Agent，让它完成安装。**

```text
请用 Harness 内置插件管理器在当前配置中安装并启用这个 Codex 登录插件：
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.2.0.tar.gz
替换同名插件前请先问我，不要修改模型设置、退出登录或重启应用。完成后请核对并报告版本和运行状态。
```

安装后，打开 **设置 → Codex 登录**，自行完成 ChatGPT 授权。已登录的用户可直接查看额度。请勿将密码、设备码或令牌发给 Agent。

### 手动安装

如果选择手动安装，在 **插件 → 添加插件** 中粘贴以下地址，确认来源后安装并启用。无需手动下载或解压。

```text
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.2.0.tar.gz
```

- **已用 `link:` 链接到本仓库？** 更新本地目录后完全退出并重开 Harness，无需重装。
- **从其他来源切换？** 上游和本分支包名相同。先核对来源和版本，再用插件管理器替换。不要点「退出登录」，这会删除凭证。
- **Windows 安装报错或乱码？** 如果 `github:` 安装提示 `ERR_PNPM_GIT_RESOLVE_FAILED` 或 `git ls-remote` 失败，改用上面的 HTTPS 地址。详见[安装排错](INSTALL.md#排错)。

## 用法

先在 **设置 → 模型** 确认已添加 `openai-codex`。如果缺少该供应商，添加时将 API Key 留空；已有的路由无需重复添加。详见[安装指南](INSTALL.md)。

打开 **设置 → Codex 登录**。

![Codex 登录，未登录状态](assets/screenshot-settings.png)

点按钮，选登录方式：**浏览器登录**（默认，插件会尝试打开授权页，回调落到
`127.0.0.1:1455`）或者 **设备码**（浏览器不在这台机器上时用）。

登录后可在本页查看脱敏账号、套餐、登录有效期和各时间窗口的剩余额度。点击 **测试连接** 会用当前账号重新查询额度，并显示结果与更新时间。测试不发送模型请求，成功只表示额度接口可用。点击 **退出登录** 会删除凭证。

### 查看剩余额度

在 **设置 → Codex 登录** 的额度卡片底部，可打开 **颜色随用量变化**。默认关闭，圆环和进度条使用主题文字色。开启后，每个窗口按剩余额度独立变色：超过 50% 为绿色，降到 50% 变橙，降到 20% 变红。开关状态保存在当前设备上。

![Codex 登录页已开启颜色随用量变化，7 天额度剩余 99%，账号资料已遮挡](assets/settings-quota.webp)

选择 `openai-codex` 后，模型选择器旁的圆环优先显示 **5 小时剩余额度**。如果没有 5 小时数据，则显示可用窗口中最低的剩余百分比。点击圆环可查看各窗口（例如 5 小时、7 天）的剩余比例、重置倒计时和更新时间，也可以手动刷新。

![输入框旁的圆环、99% 数字和展开详情中的进度条同步显示为绿色](assets/codex-quota.webp)

登录页和圆环共用额度数据，每 5 分钟及窗口重置时重新查询。倒计时在本地运行，不会每秒请求接口。切换到其他供应商时圆环隐藏；两个界面都关闭后停止定时查询。圆环需要宿主提供 `conversation.input.right`、`modelSelection.next` 和 `useDocumentPortal`。

`—` 表示暂时读不到额度，并非已经用完。点击查看原因。若授权过期，插件不会自行续期；正常使用 Codex 让 pi-ai 刷新凭证后再查，或重新登录。

<details>
<summary>彩蛋：关于上面那张小图</summary>

> AI：「已将新版介绍截图裁剪至额度控件区域，避免展示人像及聊天内容。」

于是我把这句话截了个全屏。

![Harness 全屏截图：AI 正在解释为什么要裁掉人像和聊天内容，两侧工作区已打码](docs/desktop-easter-egg.webp)

</details>

## 主要流程

![Codex 登录主流程：登录卡片 → 插件宿主服务 → Harness 与 pi-ai 授权 → 返回脱敏登录状态](assets/architecture-flow-simple.svg)

插件负责发起登录、转达授权提示，并在卡片里展示脱敏状态；OAuth、凭证存储和刷新仍由 Harness 与 pi-ai 负责。

## 验证到什么程度

测试版在 DSH `0.4.0-rc.1` 的临时 profile 中验证了打包安装、本地链接、冷启动以及浏览器中的未登录卡片。自动测试使用模拟账号和额度响应，不代表已通过真实登录、额度请求或模型调用。测试范围和上游历史记录见 [VERIFICATION.md](VERIFICATION.md)。

## 出问题了

反馈时请提供 DSH 版本、插件版本、安装方式和脱敏错误，不要发送授权链接、设备码或凭证。

| 卡片显示 | 含义 |
|---|---|
| 「正在连接 Harness…」 | 宿主接口还没发布，约 2 秒后会放弃并报错 |
| 「连不上 Harness 的登录服务」 | bundle 加载了，但宿主拒绝了它的 Remote contribution |
| 「Codex 路由尚未在配置里声明」 | 在模型设置中添加 `openai-codex`，保留订阅认证 |
| 「界面组件缺失 …」 | 宿主重命名了某个 UI primitive |

真正的原因在浏览器控制台里，日志以 `[dsh-codex-oauth]` 开头，最后一条会告诉你它走
到了哪一步。

重启后若提示 `ERR_MODULE_NOT_FOUND`，先检查插件版本和安装来源，参见 [排错](INSTALL.md#排错)。

## 开发

```sh
pnpm install
npm run check     # 类型检查（宿主 + 客户端）→ 构建 → 预检断言
npm test
```

`src/` 是 TypeScript 源码。改动后运行 `npm run check`，将 `lib/` 和 `client/client.js` 的构建结果与源码一并提交，用户安装时无需构建。

### 宿主依赖与升级

安装时不构建，也不安装 DSH 服务包。授权、凭证和 Typert 协议模块声明为可选 peer：
本地链接安装时，DSH 会从宿主加载它们；pnpm 不会自动安装另一份，避免旧版包覆盖
内置授权和账号服务（[Issue #3](https://github.com/callqh/dsh-codex-oauth/issues/3)）。
`hoisted` 和 `isolated` 均可使用，无需更改 profile 的依赖布局。

未来宿主 API 变更可能影响兼容性。请通过插件管理器升级，不要手动删改其他插件的依赖。

## 安全

token 只留在宿主侧。凭证只存一份——harness 凭证库里 `llm-pi-ai/openai-codex` 那条
记录，由 pi-ai 按它自己的格式写入。宿主用现有 OAuth 凭证向 ChatGPT 查询额度，浏览器端只拿到脱敏登录信息和额度摘要。
完整边界见 [SECURITY.md](SECURITY.md)。

## 许可

[MIT](LICENSE)
