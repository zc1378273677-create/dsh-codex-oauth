# 安装与使用

**dsh-codex-oauth** 的完整安装步骤。[README](README.md) 讲的是这个插件是什么、
怎么工作；这份文件只讲怎么把它跑起来。

桌面端可直接跳到[安装插件](#3-安装插件)，然后确认 [Codex 路由](#2-声明路由)。

- [交给 AI agent 做](#交给-ai-agent-做)
- [环境要求](#环境要求)
- [1. 确认你在哪个 profile](#1-确认你在哪个-profile)
- [2. 声明路由](#2-声明路由)
- [3. 安装插件](#3-安装插件)
- [4. 重启](#4-重启)
- [5. 检查卡片](#5-检查卡片)
- [6. 登录](#6-登录)
- [7. 使用 Codex 模型](#7-使用-codex-模型)
- [卸载](#卸载)
- [排错](#排错)

## 交给 AI agent 做

日常安装可直接复制 [README 中的简短指令](README.md#让-agent-安装推荐)。如果需要 Agent 逐项检查环境和路由，请复制下面的完整指令：

```text
请为我现在使用的 profile 安装并配置这个 DeepSeek Harness 插件：
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
装完做验证。先读那个仓库里的 INSTALL.md。

硬性要求：
- 只操作当前 profile。直接使用上面的 HTTPS 地址，不要改写成 github: 或安装 Git。
- 同一来源、同一版本已启用时只做验证。替换同名包前，告诉我来源和版本并等我确认。不要退出登录。
- openai-codex 路由必须保持 KEYLESS：`providers: { "openai-codex": {} }`。
  绝对不要给它加 apiKeyEnv —— 那会把 ChatGPT 订阅认证换成 API Key，登录就废了。
- 使用应用内的插件管理器，不手动修改 profile。若缺路由，告诉我如何在模型设置中添加。
- 不要自己重启 Harness。告诉我什么时候重启，然后就停在那里。
- 不要增删或升级其它任何东西。

做完请汇报：
1. 你找到的是哪个 profile、哪个 Harness 版本；
2. 路由是否已存在，以及你具体改了什么；
3. 你用哪种方式安装的插件，附上确切命令或操作；
4. 我应该在「设置 -> Codex 登录」里看到什么；
5. 失败时仅提供脱敏的错误信息。
```

## 环境要求

- 开发和测试使用 **DeepSeek Harness `0.4.0-rc.1`**，保留原有的 `0.2` 和 `0.3` 兼容范围。
  用 `dsh --version` 核对运行时版本，不要把桌面外壳版本当作 DSH 版本。
- 一个 **ChatGPT Plus 或 Pro** 订阅。
- 对 DSH home 的写权限（默认 `~/.dsh`，或 `$DSH_HOME`）。

## 宿主依赖

本插件复用 DSH 的服务，不需要单独安装服务包、运行构建脚本或改变依赖布局。请勿放行不兼容版本。

## 1. 确认你在哪个 profile

一个 profile 就是 `~/.dsh/profiles/` 下的一个目录。你在用哪个，决定了插件怎么装。

| 你的运行方式 | profile | 安装途径 |
|---|---|---|
| 桌面端应用 | `desktop` | 应用内的插件管理器 |
| 终端里的 `dsh --profile web` | `web`（或你 `--profile` 指定的） | 命令行或插件管理器 |

## 2. 声明路由

在 **设置 → 模型** 中查找 `openai-codex`。如果已有可用的订阅路由，保留原配置；否则添加该供应商，API Key 留空。不要覆盖其他供应商。如果当前界面要求必须填入密钥，先停止并核对是否选中了 `openai-codex`。

以下是目标配置的含义，供核对，**不要用它替换已有配置**：

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
```

### 为什么必须是空值

`{}` 表示 **keyless** 路由：保留供应商自己的认证方式，对 `openai-codex` 来说就是
pi-ai 的 ChatGPT OAuth——正是登录写进去的那份授权。

如果改成写 `apiKeyEnv`，认证就换成了 API Key。登录照样"看起来成功"，但模型会一直
认证失败。

没有路由时，即使登录成功，模型也可能不可用。卡片发现路由缺失时会提示你去模型设置。

## 3. 安装插件

如果「代码来源」是指向本仓库的 `link:`，更新所链接的目录后直接跳到第 4 步。DSH `0.4.0-rc.1` 需要本分支的 `0.1.2-quota.6` 或更新版本，无需放行不兼容版本。

上游和本分支的包名相同，不能仅凭包名判断来源。若已安装旧版，请先确认来源和版本，再通过插件管理器移除旧包并安装本版。升级时不要点「退出登录」。

### 桌面端 → 应用内插件管理器

打开侧边栏 **插件 → 添加插件**，粘贴以下 HTTPS 地址（**免 Git**，无需手动下载或解压）：

```text
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
```

如果 Harness 能调用 Git，也可以改用同一标签的简写（二选一）：

```text
github:zc1378273677-create/dsh-codex-oauth#v0.1.2-quota.6
```

确认来源、安装并启用。核对版本为 `0.1.2-quota.6`。不要在桌面端手改 profile 或用同名 npm 包代替。

### 由 CLI 管理的 profile → `dsh plugin add`

以下命令仅用于由 CLI 管理的 `web` profile：

```sh
dsh plugin --profile web add https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
```

## 4. 重启

支持热加载的版本可能立即生效。为验证本次修复，请保存工作后完全退出应用并重新打开，而不是只刷新窗口。

## 5. 检查卡片

打开 **设置 → Codex 登录**，应该看到：

![Codex 登录，未登录状态](assets/screenshot-settings.png)

如果显示「Codex 路由尚未在配置里声明」，请核对第 2 步。若已登录，直接跳到第 7 步。

## 6. 登录

点 **使用 ChatGPT 账号登录**。流程会先问你想用哪种方式：

### 浏览器登录（默认）

授权页面会在新标签页打开，回调由主机侧的 `127.0.0.1:1455` 接住。在那里完成登录，
卡片会在一秒左右变成已登录，**不需要刷新页面**。

等待期间，卡片上还有一个链接和一个 **复制链接** 按钮，供标签页没打开时使用。

### 设备码登录

浏览器在另一台机器上时选这个。卡片会显示 `XXXX-XXXX` 和一个可复制的地址。

> 这种方式需要先在 ChatGPT → 设置 → 账户安全与登录里打开
> **「为 Codex 启用设备代码授权」**。默认的浏览器登录不需要。

### 登录成功的样子

- **账号**：仅显示部分字符，例如 `a1b2c3d4…9f0e`。过短或缺失时显示「未知」。
- **套餐** —— 你的订阅等级。
- **有效期** —— access token 的过期时间。

点击 **测试连接**，检查额度接口是否可用及剩余额度是否更新。此测试不调用模型。点「退出登录」会删除 Harness 保存的 Codex 凭证。

## 7. 使用 Codex 模型

选择供应商为 `openai-codex` 的模型，检查输入框旁的额度圆环是否优先显示 5 小时剩余额度。点击查看各时间窗口和重置倒计时，手动刷新一次。切换到其他供应商时圆环应隐藏。`—` 表示暂时无法读取，不代表额度为零。

## 卸载

仅卸载或换版本：用插件管理器移除 `dsh-codex-oauth`。只有在确定要删除宿主保存的 Codex 凭证时，才在卸载前点击 **退出登录**。

## 排错

**`github:` 安装失败或 Windows 中文报错乱码**

`ERR_PNPM_GIT_RESOLVE_FAILED` 或 `git ls-remote failed` 表示 pnpm 未能解析 Git 来源，此时插件还没运行。可直接改用[第 3 步](#3-安装插件)的 `.tar.gz` 地址，无需退出登录。

- 如果看到 `spawn git ENOENT` 或提示找不到 `git`，在 Windows 终端运行 `where.exe git` 和 `git --version`。即使终端能找到 Git，桌面应用的 `PATH` 也可能不同。安装 Git 或更新 `PATH` 后，请完全退出并重新打开 Harness。
- 如果 Git 可用，请检查网络和标签是否存在。仅凭错误码或乱码不能断定 Git 未安装。

第 3 步的地址会跳转到下面的 GitHub Codeload 直链。Windows 用户已报告通过 `install_bundle` 用此直链安装成功。如果插件管理器要求地址以 `.tar.gz` 结尾，请使用第 3 步的地址。

```text
https://codeload.github.com/zc1378273677-create/dsh-codex-oauth/tar.gz/refs/tags/v0.1.2-quota.6
```

**重启后找不到宿主模块**

如果重启后提示 `ERR_MODULE_NOT_FOUND: Cannot find package '@deepseek-ai/dsh-authorization'`，
插件在读取账号前就已停止。请检查插件管理器里的安装来源和版本，更新到 `0.1.2-quota.2`
或更新版本，再重新启用。本地目录安装需要保留所链接的项目目录和构建产物；不需要
在 profile 中单独安装 DSH 的服务包，也不需要退出账号。

| 你看到的 | 含义 | 怎么办 |
|---|---|---|
| 「正在连接 Harness…」 | 宿主接口还没发布 | 等一下；约 2 秒后会放弃并报错 |
| 「连不上 Harness 的登录服务」 | 客户端 bundle 已加载，但宿主拒绝了它的 Remote contribution | 打开浏览器控制台，看 `[dsh-codex-oauth]` 开头的行 |
| 「界面组件缺失 …」 | 宿主重命名了某个 UI primitive | 带上你的 Harness 版本反馈 |
| 「Codex 路由尚未在配置里声明」 | 缺第 2 步 | 在模型设置中添加该供应商，不填 API Key |

客户端做的每一步都会以 `[dsh-codex-oauth]` 为前缀打到浏览器控制台，最后一条会告诉
你它走到了哪一步：

```
[dsh-codex-oauth] client apply
[dsh-codex-oauth] Remote namespace "codexAuth" mounted
[dsh-codex-oauth] slot "settings.section" is declared; adding the codex-oauth section
[dsh-codex-oauth] card mounted in its settings section
```

反馈时请注明 DSH 版本、插件版本、安装方式、重启前后的差异和脱敏错误。请勿分享账号详情、授权链接、回调地址、设备码或完整日志。
