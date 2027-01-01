# 更新记录 · Changelog

原作者 [Liuqh233 (@callqh)](https://github.com/callqh) 在 [上游 v0.1.1](https://github.com/callqh/dsh-codex-oauth/commit/3a6d3fe) 提供了 Codex 登录卡片、浏览器和设备码授权入口、账号状态展示与宿主服务复用。本分支从这里开始，保留原作者署名和 [MIT 许可](LICENSE)。

This fork builds on Liuqh233’s sign-in card, browser and device-code flows, account status and host service integration. The entries below cover this fork only.

## [0.2.0](https://github.com/zc1378273677-create/dsh-codex-oauth/compare/v0.1.2-quota.6...v0.2.0)

- 修复返回设置页或完成登录后，旧授权提示再次打开浏览器的问题。只有在当前卡片主动发起浏览器登录时才尝试打开一次；弹窗被拦截时仍可点击或复制链接。
- 更新中英文授权提示，新增主动登录、重新挂载和已授权状态的回归测试。
- 推荐通过 Agent 使用免 Git 的 HTTPS 地址安装；重整双语 README，补齐本分支历次更新记录。

Browser sign-in opens at most once per locally started attempt. Returning to settings or restoring a completed attempt no longer reopens the page. Updated prompts, regression tests, Git-free installation instructions and bilingual documentation.

## [0.1.2-quota.6](https://github.com/zc1378273677-create/dsh-codex-oauth/tree/v0.1.2-quota.6)

适配 DSH `0.4.0-rc.1`，修复宿主版本检查阻止插件启动的问题。Updated host compatibility so the plugin can start on DSH `0.4.0-rc.1`.

## [0.1.2-quota.5](https://github.com/zc1378273677-create/dsh-codex-oauth/tree/v0.1.2-quota.5)

新增可选额度配色，圆环、百分比和进度条按各窗口剩余比例同步变色，默认关闭。Added opt-in colors for the ring, percentages and bars.

## [0.1.2-quota.4](https://github.com/zc1378273677-create/dsh-codex-oauth/tree/v0.1.2-quota.4) · 已撤回功能 / Reverted feature

曾支持自定义剩余额度小数位，随后在 [141d38c](https://github.com/zc1378273677-create/dsh-codex-oauth/commit/141d38c) 恢复 quota.3 的显示方式。Custom decimal precision was reverted before quota.5 and is not part of 0.2.0.

## [0.1.2-quota.3](https://github.com/zc1378273677-create/dsh-codex-oauth/tree/v0.1.2-quota.3)

设置页加入额度和连接测试，与输入框共享刷新结果；圆环优先显示 5 小时窗口。更新截图、隐私遮挡和双语致谢。Added quota and a connection test in settings, shared refreshes and five-hour priority. Updated screenshots, redactions and attribution.

## [0.1.2-quota.2](https://github.com/zc1378273677-create/dsh-codex-oauth/tree/v0.1.2-quota.2)

修复冷启动时找不到宿主模块的问题，补充脱敏桌面截图。Fixed host module resolution on cold start and documented the indicator with a redacted screenshot.

## [0.1.2-quota.1](https://github.com/zc1378273677-create/dsh-codex-oauth/commit/87f3238) · 初始提交 / Initial fork build

在模型选择器旁加入额度圆环、窗口详情和重置倒计时。Added the quota ring, per-window details and reset countdowns beside the model picker.
