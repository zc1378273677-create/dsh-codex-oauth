# Install and usage

Step-by-step setup for **dsh-codex-oauth**. The [README](README.en.md) explains
what the plugin is and how it works; this file is only about getting it running.

On Desktop, start with [Install the plugin](#3-install-the-plugin), then check [the route](#2-declare-the-route).

- [Give this to your AI agent](#give-this-to-your-ai-agent)
- [What you need](#what-you-need)
- [1. Find your profile](#1-find-your-profile)
- [2. Declare the route](#2-declare-the-route)
- [3. Install the plugin](#3-install-the-plugin)
- [4. Restart](#4-restart)
- [5. Check the card](#5-check-the-card)
- [6. Sign in](#6-sign-in)
- [7. Use the Codex models](#7-use-the-codex-models)
- [Uninstall](#uninstall)
- [Troubleshooting](#troubleshooting)

## Give this to your AI agent

For a quick install, copy the [short prompt in the README](README.en.md#let-your-agent-install-it-recommended). For a detailed environment and route check, use this prompt instead:

```text
Install and configure this DeepSeek Harness plugin for my current profile:
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
Read INSTALL.en.md in that repository first. Verify the installation afterwards.

Ground rules:
- Work only on my current profile. Use the HTTPS URL above as-is. Do not switch
  to a github: spec or install Git.
- If this version is already enabled from the same source, just verify it.
  Before replacing an existing copy, report its source and version and wait for
  my confirmation. Do not sign out.
- The openai-codex route must stay KEYLESS: `providers: { "openai-codex": {} }`.
  Never add apiKeyEnv to it — that swaps the ChatGPT subscription auth for an
  API key and breaks the sign-in.
- Use the in-app plugin manager. Do not edit my profile by hand. If the route
  is missing, tell me how to add it in Models.
- Do not restart Harness yourself. Tell me when to, and stop there.
- Do not add, remove, or upgrade anything else.

When you are done, report:
1. which profile and which Harness version you found;
2. whether the route was already declared, and exactly what you changed;
3. how you installed the plugin, with the exact command or action;
4. what I should see in Settings -> Codex sign-in;
5. any errors, with sensitive information removed.
```

## What you need

- Development and testing use **DeepSeek Harness `0.4.0-rc.1`**. The previous `0.2` and `0.3` compatibility ranges are unchanged.
  Check `dsh --version` for the runtime, not the Desktop shell version.
- A **ChatGPT Plus or Pro** subscription.
- Write access to your DSH home (`~/.dsh` by default, or `$DSH_HOME`).

## Host dependencies

This plugin ships built artifacts and uses host-provided services. Do not install DSH service packages, change the dependency layout, approve build scripts or grant version exemptions to get it running.

## 1. Find your profile

A profile is a directory under `~/.dsh/profiles/`. Which one you are using
decides how the plugin gets installed.

| Where you are running | Profile | Install route |
|---|---|---|
| Desktop | `desktop` | the in-app plugin manager |
| `dsh --profile web` | `web` (or the profile you selected) | CLI or plugin manager |

## 2. Declare the route

Look for `openai-codex` in **Settings → Models**. Keep an existing working subscription route. If missing, add the provider and leave the API key blank. If the form requires a key, stop and check the provider name.

This example shows the intended route. **Do not replace an existing configuration with it.**

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
```

### Why the empty value matters

`{}` is a **keyless** route: it keeps the provider's own authentication, which
for `openai-codex` is pi-ai's ChatGPT OAuth — the grant the sign-in writes.

Adding an `apiKeyEnv` instead replaces that with an API key. The sign-in will
still appear to work and the models will stop authenticating.

Without this route you can sign in but may not be able to use the models. The sign-in card points you to Models when it detects a missing route.

## 3. Install the plugin

If the source is a `link:` to this checkout, update the linked directory and skip to step 4. DSH `0.4.0-rc.1` requires `0.1.2-quota.6` or later from this fork. No version exemption is needed.

Upstream and the fork share a package name. Check the existing source and version before removing an older copy through Plugin Manager. Do not sign out to upgrade.

### Desktop → the plugin manager

In **Plugins → Add plugin**, paste this HTTPS URL (**no Git required**). You do not need to download or extract the archive yourself.

```text
https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
```

If Harness can run Git, you can instead use the shorthand for the same tag. Choose one source only:

```text
github:zc1378273677-create/dsh-codex-oauth#v0.1.2-quota.6
```

Confirm the source, install and enable it, then check for version `0.1.2-quota.6`. Do not edit the Desktop profile manually or substitute an npm package with the same name.

### CLI-managed profiles → `dsh plugin add`

For the CLI-managed `web` profile only:

```sh
dsh plugin --profile web add https://github.com/zc1378273677-create/dsh-codex-oauth/archive/refs/tags/v0.1.2-quota.6.tar.gz
```

## 4. Restart

Hot reload may activate the plugin immediately. To test the startup fix, save your work and fully quit and reopen Harness, rather than just reloading the window.

## 5. Check the card

Open **Settings → Codex sign-in**. You should see:

![Codex sign-in, not signed in](assets/screenshot-settings.png)

If the card reports a missing route, check step 2. If already signed in, skip to step 7.

## 6. Sign in

Press **Sign in with ChatGPT**. The flow asks which method you want:

### Browser login (default)

The authorization page opens in a new tab, and the callback is caught on the
host at `127.0.0.1:1455`. Complete the login there; the card flips to signed in
within about a second, with no page refresh.

While it waits, the card also offers a link and a **Copy link** button for when
the tab did not open.

### Device code login

Choose it if the browser is on another machine. The card shows a `XXXX-XXXX`
code and the address to enter it on, with a copy button.

> This method needs **"Enable device code authorization for Codex"** turned on in
> ChatGPT → Settings → Account security & login. The default browser login does
> not need it.

### What success looks like

- **Account**: masked, e.g. `a1b2c3d4…9f0e`. Missing or short IDs display as unknown.
- **Plan** — your subscription tier.
- **Sign-in valid until** — the access token's expiry.

Click **Test connection** to check the quota endpoint and refresh the displayed limits. This does not call a model. Signing out deletes the Codex credential stored in Harness.

## 7. Use the Codex models

Pick a model with provider `openai-codex`. Check that the ring prefers the 5-hour quota when available. Click it to inspect the windows and reset countdowns, then refresh once. Switching providers should hide the ring. A dash means unavailable, not zero.

## Uninstall

Remove `dsh-codex-oauth` in Plugin Manager. Only click **Sign out** first if you intend to delete the Codex grant from Harness.

## Troubleshooting

**Failed `github:` install or garbled Windows error text**

`ERR_PNPM_GIT_RESOLVE_FAILED` or `git ls-remote failed` means pnpm could not resolve the Git source. The plugin has not run yet. Retry with the `.tar.gz` URL in [step 3](#3-install-the-plugin). You do not need to sign out.

- If you see `spawn git ENOENT` or a message saying Git was not found, run `where.exe git` and `git --version` in a Windows terminal. Desktop may have a different `PATH` from your terminal. Fully quit and reopen Harness after installing Git or updating `PATH`.
- If Git is available, check connectivity and the release tag. Neither the error code nor garbled text alone proves that Git is missing.

The URL in step 3 redirects to the GitHub Codeload URL below. A Windows user reported success with this direct URL via `install_bundle`. If Plugin Manager requires a URL ending in `.tar.gz`, use the one in step 3.

```text
https://codeload.github.com/zc1378273677-create/dsh-codex-oauth/tar.gz/refs/tags/v0.1.2-quota.6
```

**Missing host module at startup**

If startup reports `ERR_MODULE_NOT_FOUND: Cannot find package '@deepseek-ai/dsh-authorization'`,
the plugin failed before it could read the account. Check the source and version in Plugin
Manager, update to `0.1.2-quota.2` or newer and enable the plugin again. For a local link,
keep the checkout and its built files in place. Do not install DSH services into the profile
or sign out to fix this error.

| What you see | What it means | What to do |
|---|---|---|
| "Connecting to Harness…" | The host interface has not been published yet | Wait a second; it gives up after ~2s |
| "Cannot reach the Harness sign-in service" | The client bundle loaded but the host refused its Remote contribution | Open the browser console and read the `[dsh-codex-oauth]` lines |
| "ui-primitives module is missing …" | A host build that renamed a UI primitive | Report it with your Harness version |
| "The Codex route is not declared yet" | Step 2 is missing | Add the provider in Models without an API key |

Everything the client half does is logged under a `[dsh-codex-oauth]` prefix in
the browser console. The last line it prints says how far it got:

```
[dsh-codex-oauth] client apply
[dsh-codex-oauth] Remote namespace "codexAuth" mounted
[dsh-codex-oauth] slot "settings.section" is declared; adding the codex-oauth section
[dsh-codex-oauth] card mounted in its settings section
```

Include your DSH version, plugin version, install method, behavior before and after restart, and redacted errors in reports. Never share account details, sign-in or callback links, device codes or full logs.
