> **Thank you to the original author, [Liuqh233 (@callqh)](https://github.com/callqh),** for open-sourcing [dsh-codex-oauth](https://github.com/callqh/dsh-codex-oauth) and bringing Codex sign-in to DeepSeek Harness. This fork builds on that work with quota monitoring and a connection test.

# dsh-codex-oauth · Codex sign-in and quota monitoring for DeepSeek Harness

Sign in to OpenAI Codex with your ChatGPT Plus or Pro subscription, without an API key. This unofficial fork keeps the original OAuth flow and adds:

- **5-hour and 7-day quota:** The ring beside the model picker prioritizes the 5-hour window. Click it to see remaining percentages and reset countdowns for each window.
- **Color by usage:** Optionally color the ring, percentages and bars by remaining quota. Off by default.
- **Connection test:** Check the quota endpoint in **Settings → Codex sign-in** without sending a model request.
- **Shared updates:** Settings and the composer refresh together and clear their quota data on sign-out.

Based on [upstream v0.1.1](https://github.com/callqh/dsh-codex-oauth/commit/3a6d3fe440f90b9de2b47fb283898d5310887d18), this fork is maintained independently by [zc1378273677-create](https://github.com/zc1378273677-create) under the original [MIT license](LICENSE). It is not endorsed by upstream, OpenAI or DeepSeek. The signed-out screenshot and earlier integration results come from upstream. See [Security](SECURITY.md) for details on quota requests.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DSH%20tested-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

English | [中文](README.md)

Harness and pi-ai handle OAuth, credential storage and token refresh. The plugin starts sign-in and displays quota without storing a second copy of your token.

## Quick install (no Git required)

### Let your agent install it (recommended)

Click the copy button in the top-right corner of the code block, then **paste this message into a DeepSeek Harness chat to let your agent handle installation.**

```text
Use the built-in Harness Plugin Manager to install and enable this Codex sign-in plugin
in my current profile:
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
Ask before replacing an existing copy. Do not change model settings, sign me out or
restart Harness. Verify and report the installed version and status.
```

After installation, open **Settings → Codex sign-in** and sign in with ChatGPT yourself. If you're already signed in, you can check your quota right away. Never share passwords, device codes or tokens with the agent.

### Install manually

Paste this URL into **Plugins → Add plugin**, confirm the source, then install and enable it. No manual download or extraction needed.

```text
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
```

- **Already using a `link:` to this checkout?** Update the checkout, then fully quit and reopen Harness. No reinstall is needed.
- **Switching sources?** Upstream and this fork share a package name. Check the source and version before replacing the plugin in Plugin Manager. Do not sign out: that deletes your stored grant.
- **Garbled Windows errors?** If a `github:` install fails with `ERR_PNPM_GIT_RESOLVE_FAILED` or `git ls-remote`, use the HTTPS URL above. See [Troubleshooting](INSTALL.en.md#troubleshooting).

## Use

Check **Settings → Models** for `openai-codex`. Add the provider only if missing and leave the API key blank for subscription sign-in. See the [installation guide](INSTALL.en.md) for details.

Open **Settings → Codex sign-in**.

![Codex sign-in, not signed in](assets/screenshot-settings.png)

Press the button and pick a login method: **Browser login** (default — the page
opens in a new tab, the callback lands on `127.0.0.1:1455`) or **Device code**
for when the browser is on another machine.

After sign-in, the page shows your masked account, plan, sign-in expiry and remaining quota for each window. **Test connection** requests fresh quota and shows the result and update time. It checks the quota endpoint only, not model inference. **Sign out** deletes the credential.

### Remaining quota

Turn on **Color by usage** at the bottom of the quota card in **Settings → Codex sign-in**. By default the ring and bars use the theme's text color. When enabled, each window is green above 50% remaining, orange above 20% through 50%, and red at 20% or less. The switch setting is saved locally.

![Color by usage enabled in Codex settings with 99% of the 7-day quota remaining. Account details are redacted.](assets/settings-quota.webp)

Select `openai-codex` to see the **5-hour quota remaining** beside the model picker. If the 5-hour window is missing, the ring shows the lowest remaining percentage across the available windows. Click the ring to see each window (for example, 5 hours and 7 days), its reset countdown, the last update time and a refresh button.

![The ring, 99% label and progress bar in the open quota panel all appear in green.](assets/codex-quota.webp)

Settings and the ring share a quota check every five minutes and at reset; countdown ticks are local. Switching providers hides the ring. Scheduled checks stop when neither view is mounted. The ring requires `conversation.input.right`, `modelSelection.next` and `useDocumentPortal`.

`—` means unavailable, not zero. Click for details. If authorization expired, refresh the display after normal Codex use lets pi-ai renew the grant, or sign in again.

## Verified

We tested packaged installs, local links, cold starts and the signed-out card in a browser using disposable DSH `0.4.0-rc.1` profiles. Automated tests use simulated accounts and quota responses. They do not establish live sign-in, quota access or inference. See [VERIFICATION.md](VERIFICATION.md) for the scope and historical upstream results.

## Not working?

Include the DSH and plugin versions, install method and redacted errors in reports. Never share sign-in links, codes or credentials.

| Card | Meaning |
|---|---|
| "Connecting to Harness…" | The host interface has not been published yet; it gives up after ~2s |
| "Cannot reach the Harness sign-in service" | The bundle loaded but the host refused its Remote contribution |
| "The Codex route is not declared yet" | Add `openai-codex` in Models without an API key |
| "ui-primitives module is missing …" | A host build that renamed a UI primitive |

The browser console carries the reason, under a `[dsh-codex-oauth]` prefix. The
last line it prints says how far it got.

For `ERR_MODULE_NOT_FOUND` at startup, check the installed version and source first. See [Troubleshooting](INSTALL.en.md#troubleshooting).

## Development

```sh
pnpm install
npm run check     # typecheck (host + client) → build → preflight assertions
npm test
```

After changing TypeScript under `src/`, run `npm run check`. Commit `lib/` and `client/client.js` alongside the source so installation requires no build.

### Host dependencies and upgrades

The distribution runs no install-time build. Authorization, credentials and the Typert
protocol are optional peers: DSH resolves them from the host for linked checkouts,
and pnpm does not auto-install copies that could shadow the
built-in authorization and account services ([Issue #3](https://github.com/callqh/dsh-codex-oauth/issues/3)).
Both `hoisted` and `isolated` layouts are supported; changing the profile layout is unnecessary.

Future host API changes may affect compatibility. Use Plugin Manager to upgrade and leave other plugins' dependencies intact.

## Security

Tokens stay on the host. The credential lives in one place — the harness
credential store, under `llm-pi-ai/openai-codex`, written by pi-ai in pi-ai's
format. The host uses the existing OAuth grant to query ChatGPT; only sanitized
sign-in facts and quota summaries reach the browser. [SECURITY.md](SECURITY.md) has the full boundary.

## License

[MIT](LICENSE)
