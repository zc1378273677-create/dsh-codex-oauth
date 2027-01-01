/**
 * The card's two dictionaries.
 *
 * Written to one rule: every line has to answer "so what?". A state says what
 * is true, a failure says what happened and what to do about it, and anything
 * a user cannot act on does not appear at all. The one exception is the
 * advanced note about the profile route, which is only rendered when the host
 * actually reports the route missing — a state the user can fix.
 *
 * @module dsh-codex-oauth/client/locales
 */

/** The locale namespace this plugin registers its dictionaries under. */
export const NS = 'codex-oauth'

export const zh = {
  nav: 'Codex 登录',
  quota: 'Codex 剩余额度',
  quotaColors: '颜色随用量变化',
  quotaColorsHint: '剩余超过 50% 为绿色，降至 50% 变橙，降至 20% 变红。',
  colorUnsaved: '无法保存颜色设置，本次选择仅在当前页面生效。',
  testConnection: '测试连接',
  testHint: '测试仅查询额度，不发送模型请求。',
  testing: '正在测试连接…',
  quotaConnected: '额度接口连接成功',
  remaining: '剩余',
  primary: '主要额度',
  secondary: '次要额度',
  day: '天',
  hour: '小时',
  minute: '分钟',
  second: '秒',
  resetsIn: '距重置',
  resetDue: '等待额度更新',
  noReset: '暂未提供重置时间',
  refreshed: '更新于',
  refresh: '刷新额度',
  refreshing: '正在刷新…',
  quotaSignedOut: '请在「设置 → Codex 登录」中登录。',
  quotaExpired: '授权已过期。使用 Codex 后刷新额度，或重新登录。',
  quotaLimited: '查询过于频繁，请稍后刷新。',
  quotaUnavailable: '暂时无法读取额度，请稍后刷新。',
  title: 'OpenAI Codex',
  subtitle: 'ChatGPT Plus / Pro 订阅',
  signedIn: '已登录',
  signedOut: '未登录',

  account: '账号',
  plan: '套餐',
  expires: '登录有效期至',
  unknown: '未知',
  planPlus: 'Plus',
  planPro: 'Pro',

  signIn: '使用 ChatGPT 账号登录',
  signInHint: '用已有的 ChatGPT 订阅登录，不需要 API Key。',
  signingIn: '等待浏览器完成登录…',
  stepInBrowser: '在浏览器里打开下面的地址，输入设备代码：',
  openPage: '打开授权页面',
  copyCode: '复制代码',
  copyLink: '复制链接',
  copied: '已复制',
  browserOpening: '请在浏览器中完成授权。如果页面未打开，点击下方链接，或复制链接后手动打开。',
  submit: '提交',
  cancel: '取消登录',
  signOut: '退出登录',
  signOutConfirm: '退出后需要重新登录才能继续使用 Codex 模型。确定退出吗？',

  checking: '正在读取登录状态…',
  connecting: '正在连接 Harness…',
  namespaceMissing: '连不上 Harness 的登录服务（codexAuth）。插件已加载，但主进程没有把接口挂上——请把控制台里 [dsh-codex-oauth] 开头的日志发出来。',
  working: '处理中…',

  done: '登录成功。',
  cancelled: '已取消登录，没有产生任何凭证。',
  failed: '登录没有完成',

  seamsMissing: 'Harness 的授权或凭证服务没有挂载，这台机器上无法完成登录。',
  flowMissing: '当前的 Harness 版本没有为 Codex 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 openai-codex。',
  routeMissingTitle: 'Codex 路由尚未在配置里声明',
  routeMissing: '登录本身可以完成，但 Harness 还不会把请求发给 Codex——profile 里缺少 llm-pi-ai 的 providers["openai-codex"]。在「模型」设置里添加该供应商（留空即用订阅登录，不需要 API Key），然后回到这里。',
  retry: '重试',
} as const

export const en = {
  nav: 'Codex sign-in',
  quota: 'Codex remaining quota',
  quotaColors: 'Color by usage',
  quotaColorsHint: 'Green above 50% remaining, orange at 50%, red at 20% or less.',
  colorUnsaved: 'Could not save this setting. It applies only to the current page.',
  testConnection: 'Test connection',
  testHint: 'The test checks quota without sending a model request.',
  testing: 'Testing connection…',
  quotaConnected: 'Quota service connected',
  remaining: 'Remaining',
  primary: 'Primary limit',
  secondary: 'Secondary limit',
  day: 'd',
  hour: 'h',
  minute: 'm',
  second: 's',
  resetsIn: 'Resets in',
  resetDue: 'Awaiting updated quota',
  noReset: 'Reset time unavailable',
  refreshed: 'Updated',
  refresh: 'Refresh quota',
  refreshing: 'Refreshing…',
  quotaSignedOut: 'Sign in under Settings → Codex sign-in.',
  quotaExpired: 'Authorization expired. Refresh after using Codex or sign in again.',
  quotaLimited: 'Too many requests. Refresh later.',
  quotaUnavailable: 'Quota unavailable. Refresh later.',
  title: 'OpenAI Codex',
  subtitle: 'ChatGPT Plus / Pro subscription',
  signedIn: 'Signed in',
  signedOut: 'Not signed in',

  account: 'Account',
  plan: 'Plan',
  expires: 'Sign-in valid until',
  unknown: 'Unknown',
  planPlus: 'Plus',
  planPro: 'Pro',

  signIn: 'Sign in with ChatGPT',
  signInHint: 'Uses the ChatGPT subscription you already have. No API key needed.',
  signingIn: 'Waiting for the browser to finish…',
  stepInBrowser: 'Open this address in your browser and enter the device code:',
  openPage: 'Open authorization page',
  copyCode: 'Copy code',
  copyLink: 'Copy link',
  copied: 'Copied',
  browserOpening: 'Finish authorization in your browser. If the page did not open, use the link below or copy it.',
  submit: 'Submit',
  cancel: 'Cancel sign-in',
  signOut: 'Sign out',
  signOutConfirm: 'After signing out you will need to sign in again to use Codex models. Sign out?',

  checking: 'Reading sign-in state…',
  connecting: 'Connecting to Harness…',
  namespaceMissing: 'Cannot reach the Harness sign-in service (codexAuth). The plugin loaded, but the host did not publish the interface — please share the console lines starting with [dsh-codex-oauth].',
  working: 'Working…',

  done: 'Signed in successfully.',
  cancelled: 'Sign-in cancelled. Nothing was stored.',
  failed: 'Sign-in did not finish',

  seamsMissing: 'This Harness has no authorization or credential service mounted, so signing in is not possible here.',
  flowMissing: 'This Harness build registered no sign-in flow for Codex, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no openai-codex.',
  routeMissingTitle: 'The Codex route is not declared yet',
  routeMissing: 'Signing in will work, but Harness still will not route requests to Codex: the profile declares no providers["openai-codex"] for llm-pi-ai. Add that provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.',
  retry: 'Retry',
} as const

/** Every key the card renders, so a missing translation is a type error. */
export type MessageKey = keyof typeof zh

/**
 * Bind one dictionary lookup to a locale service.
 *
 * The service's own `bind` returns a function typed against an open string
 * key; this narrows it so a typo in a key is caught at build time instead.
 * @param bind - the dictionary lookup the locale service returned.
 * @returns a lookup restricted to {@link MessageKey}.
 */
export function bindMessages(bind: (key: string) => string): (key: MessageKey) => string {
  return (key) => bind(key)
}
