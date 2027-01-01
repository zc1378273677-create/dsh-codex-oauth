window.__ModuleLoader__.load({
	id: "dsh-codex-oauth",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		_deepseek_ai_dsh_client_ui_primitives = __toESM(_deepseek_ai_dsh_client_ui_primitives, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/api.ts
		/** The Remote namespace, which is the host Service key. */
		const NAMESPACE = "codexAuth";
		/** The package name this contribution is attributed to in diagnostics. */
		const PACKAGE = "dsh-codex-oauth";
		/** The only parameter type this plugin sends: a string the human typed or chose. */
		const TEXT_SCHEMA = Object.freeze({ "~standard": Object.freeze({
			version: 1,
			vendor: "dsh-codex-oauth",
			validate: (value) => typeof value === "string" ? { value } : { issues: [{ message: "expected a string" }] }
		}) });
		/** The parameter codec for one endpoint's field, named the generated way. */
		function strictTextCodec(method, field) {
			return {
				mode: "strict",
				typeSymbol: `${PACKAGE}#${NAMESPACE}/${method}:${field}`,
				create: () => TEXT_SCHEMA
			};
		}
		/** The result codec every method here uses. See {@link SrcJsonCodec}. */
		const SRC_JSON_RESULT = Object.freeze({ mode: "src-json" });
		/**
		* Declare one unary method.
		* @param method - the host method name, and the endpoint's last segment.
		* @param parameters - its parameters, in signature order.
		* @returns the descriptor.
		*/
		function unary(method, parameters = []) {
			return {
				id: `${PACKAGE}#${NAMESPACE}/${method}`,
				service: NAMESPACE,
				namespace: NAMESPACE,
				method,
				invocation: { kind: "direct" },
				parameters: parameters.map((name) => ({
					name,
					wire: name,
					source: "json",
					codec: strictTextCodec(method, name)
				})),
				result: SRC_JSON_RESULT
			};
		}
		/** The methods the host Service exports, in declaration order. */
		const CONTRIBUTION = Object.freeze({
			package: PACKAGE,
			descriptors: [
				unary("status"),
				unary("signIn"),
				unary("answer", ["value"]),
				unary("cancel"),
				unary("signOut"),
				unary("quota")
			]
		});
		/**
		* Unwrap a Remote answer, or throw the host's own message.
		* @param response - what a method of {@link CodexApi} returned.
		* @returns the host's value.
		* @throws {Error} carrying the host's message when the call failed.
		*/
		function unwrap(response) {
			if (response.ok) return response.value;
			const message = response.error?.message;
			throw new Error(typeof message === "string" && message.length > 0 ? message : "与 Harness 主进程通信失败");
		}
		//#endregion
		//#region src/client/quotaStore.ts
		const REFRESH_MS = 3e5;
		const COLOR_KEY = "dsh-codex-oauth.quotaColors";
		const errors = {
			signedOut: "quotaSignedOut",
			expired: "quotaExpired",
			limited: "quotaLimited",
			unavailable: "quotaUnavailable"
		};
		function readColors() {
			try {
				return window.localStorage.getItem(COLOR_KEY) === "1";
			} catch {
				return false;
			}
		}
		/** One request and one refresh timer for the settings page and all visible rings. */
		function createQuotaStore(read) {
			const listeners = /* @__PURE__ */ new Set();
			let snapshot = { busy: false };
			let colors = readColors();
			let unsaved = false;
			let view = {
				...snapshot,
				colors,
				unsaved
			};
			let timer;
			function publish(next) {
				snapshot = next;
				view = {
					...snapshot,
					colors,
					unsaved
				};
				listeners.forEach((notify) => notify());
			}
			function setColors(enabled) {
				colors = enabled;
				unsaved = false;
				try {
					window.localStorage.setItem(COLOR_KEY, enabled ? "1" : "0");
				} catch {
					unsaved = true;
				}
				publish(snapshot);
			}
			async function refresh() {
				if (snapshot.busy || !listeners.size) return;
				clearTimeout(timer);
				const pending = {
					quota: snapshot.quota,
					busy: true
				};
				publish(pending);
				const quota = await read().catch(() => ({ state: "unavailable" }));
				if (snapshot !== pending) return;
				const now = Date.now();
				let delay = REFRESH_MS;
				if (quota.state === "ready") {
					for (const { resetsAt } of quota.windows) if (resetsAt && resetsAt > now) delay = Math.min(delay, resetsAt - now + 500);
				}
				timer = setTimeout(refresh, delay);
				publish({
					quota,
					busy: false
				});
			}
			function subscribe(notify) {
				listeners.add(notify);
				if (listeners.size === 1) refresh();
				return () => {
					listeners.delete(notify);
					if (!listeners.size) {
						clearTimeout(timer);
						publish({ busy: false });
					}
				};
			}
			function authChanged(signedIn) {
				clearTimeout(timer);
				if (!signedIn) {
					publish({
						quota: { state: "signedOut" },
						busy: false
					});
					return;
				}
				publish({ busy: false });
				refresh();
			}
			return {
				subscribe,
				getSnapshot: () => view,
				refresh,
				authChanged,
				setColors
			};
		}
		function useQuota(store) {
			const { quota, busy, colors, unsaved } = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			return {
				ready: quota?.state === "ready" ? quota : null,
				error: quota && quota.state !== "ready" ? errors[quota.state] : null,
				busy: busy || !quota,
				colors,
				unsaved,
				setColors: store.setColors,
				refresh: store.refresh
			};
		}
		//#endregion
		//#region \0codex-css:src/client/CodexQuotaButton.module.css.mjs
		const css$1 = ".QuZLvW_trigger,.QuZLvW_refresh{height:28px;color:var(--dsw-alias-label-secondary);font:inherit;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:8px;align-items:center;gap:5px;padding:0 6px;font-size:12px;display:inline-flex}.QuZLvW_trigger:hover,.QuZLvW_trigger[aria-expanded=true],.QuZLvW_refresh:hover{background:var(--dsw-alias-bg-layer-2)}.QuZLvW_refresh:hover{color:var(--dsw-alias-label-primary)}.QuZLvW_trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary)}.QuZLvW_refresh:focus-visible{outline:2px solid var(--dsw-alias-brand-primary)}.QuZLvW_refresh{color:var(--dsw-alias-brand-primary)}.QuZLvW_refresh[aria-disabled=true]{cursor:progress;color:var(--dsw-alias-label-secondary)}.QuZLvW_trigger,.QuZLvW_window{--quota-color:var(--dsw-alias-label-primary)}.QuZLvW_trigger[data-tone=high],.QuZLvW_window[data-tone=high]{--quota-color:var(--dsw-alias-state-success-primary)}.QuZLvW_trigger[data-tone=medium],.QuZLvW_window[data-tone=medium]{--quota-color:var(--dsw-alias-state-warn-primary)}.QuZLvW_trigger[data-tone=low],.QuZLvW_window[data-tone=low]{--quota-color:var(--dsw-alias-state-error-primary)}.QuZLvW_window strong{color:var(--quota-color)}.QuZLvW_trigger[data-tone]>svg>circle{stroke:var(--quota-color)!important}.QuZLvW_trigger[data-tone]>span{color:var(--quota-color)!important;-webkit-text-fill-color:var(--quota-color)!important}.QuZLvW_panel{z-index:1000;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);width:min(264px,100vw - 16px);max-height:calc(100vh - 16px);box-shadow:0 6px 20px var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;border-radius:14px;outline:none;gap:12px;padding:12px 16px 14px;font-size:13px;line-height:1.5;display:grid;position:fixed;overflow:auto}.QuZLvW_row{justify-content:space-between;align-items:center;gap:8px;display:flex}.QuZLvW_window{gap:5px;display:grid}.QuZLvW_track{background:var(--dsw-alias-border-l1);border-radius:5px;overflow:hidden}.QuZLvW_track>div{background:var(--quota-color);height:5px}.QuZLvW_note{color:var(--dsw-alias-label-secondary);font-size:12px}.QuZLvW_note progress{width:100%;accent-color:var(--dsw-alias-brand-primary)}";
		const tagId$1 = "dsh-codex-oauth/CodexQuotaButton.module.css";
		if (typeof document !== "undefined") {
			const existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]");
			const tag = existing ?? document.createElement("style");
			if (tag.textContent !== css$1) tag.textContent = css$1;
			if (!existing) {
				tag.dataset.plugin = "dsh-codex-oauth";
				tag.dataset.pluginCss = tagId$1;
				document.head.appendChild(tag);
			}
		}
		var CodexQuotaButton_module_css_default = {
			"note": "QuZLvW_note",
			"panel": "QuZLvW_panel",
			"refresh": "QuZLvW_refresh",
			"row": "QuZLvW_row",
			"track": "QuZLvW_track",
			"trigger": "QuZLvW_trigger",
			"window": "QuZLvW_window"
		};
		//#endregion
		//#region src/client/CodexQuotaButton.tsx
		/** `next` accounts for a change that has not yet produced a model request. */
		function CodexQuotaButton({ sessionId, useProjection, useDocumentPortal, ...props }) {
			const codex = useProjection?.("modelSelection", (value) => value?.next?.provider === "openai-codex");
			const DocumentPortal = useDocumentPortal?.();
			return codex && DocumentPortal ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Quota, {
				...props,
				Portal: DocumentPortal
			}, sessionId) : null;
		}
		function windowLabel(window, t) {
			const seconds = window.durationSeconds;
			if (!seconds) return t(window.kind);
			for (const [size, unit] of [
				[86400, "day"],
				[3600, "hour"],
				[60, "minute"]
			]) if (seconds % size === 0) return `${seconds / size}${t(unit)}`;
			return `${seconds}${t("second")}`;
		}
		function countdown(at, now, t) {
			if (at === null) return t("noReset");
			const seconds = Math.ceil((at - now) / 1e3);
			if (seconds <= 0) return t("resetDue");
			const days = Math.floor(seconds / 86400);
			const clock = [
				Math.floor(seconds / 3600) % 24,
				Math.floor(seconds / 60) % 60,
				seconds % 60
			].map((part) => String(part).padStart(2, "0")).join(":");
			return `${t("resetsIn")} ${days ? `${days}${t("day")} ` : ""}${clock}`;
		}
		function quotaTone(remaining, colors) {
			if (!colors || remaining === null) return "neutral";
			return remaining <= 20 ? "low" : remaining <= 50 ? "medium" : "high";
		}
		function QuotaWindows({ windows, t, colors }) {
			const [now, setNow] = (0, react.useState)(Date.now);
			(0, react.useEffect)(() => {
				const timer = setInterval(() => setNow(Date.now()), 1e3);
				return () => clearInterval(timer);
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: windows.map((w) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexQuotaButton_module_css_default.window,
				"data-tone": quotaTone(w.remaining, colors),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: CodexQuotaButton_module_css_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: windowLabel(w, t) }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
							t("remaining"),
							" ",
							w.remaining,
							"%"
						] })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexQuotaButton_module_css_default.track,
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: { width: `${w.remaining}%` } })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexQuotaButton_module_css_default.note,
						children: countdown(w.resetsAt, now, t)
					})
				]
			}, w.kind)) });
		}
		function Quota(props) {
			const { t, Portal } = props;
			const { ready, error, busy, refresh, colors } = useQuota(props.store);
			const [open, setOpen] = (0, react.useState)(false);
			const trigger = (0, react.useRef)(null);
			const [card, setCard] = (0, react.useState)(null);
			const displayed = ready?.windows.find((w) => w.durationSeconds === 18e3) ?? ready?.windows.reduce((a, b) => a.remaining <= b.remaining ? a : b);
			const left = displayed?.remaining ?? null;
			const label = left !== null ? `${left}%` : busy ? "…" : "—";
			const status = busy ? t("refreshing") : error ? t(error) : "";
			const detail = displayed ? `${windowLabel(displayed, t)} ${label}` : status;
			const title = `${t("quota")} · ${detail}`;
			(0, react.useLayoutEffect)(() => {
				const button = trigger.current;
				if (!open || !button || !card) return;
				const doc = button.ownerDocument;
				const win = doc.defaultView;
				const position = () => {
					const rect = button.getBoundingClientRect();
					const x = rect.left + (rect.width - card.offsetWidth) / 2;
					const y = rect.top - card.offsetHeight - 8;
					card.style.left = `${Math.max(8, Math.min(x, win.innerWidth - card.offsetWidth - 8))}px`;
					card.style.top = `${Math.max(8, y >= 8 ? y : Math.min(rect.bottom + 8, win.innerHeight - card.offsetHeight - 8))}px`;
				};
				const dismiss = (event) => {
					if (!event.composedPath().includes(button) && !event.composedPath().includes(card)) setOpen(false);
				};
				position();
				card.focus({ preventScroll: true });
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
				observer?.observe(card);
				win.addEventListener("resize", position);
				doc.addEventListener("scroll", position, true);
				doc.addEventListener("pointerdown", dismiss, true);
				doc.addEventListener("focusin", dismiss, true);
				return () => {
					observer?.disconnect();
					win.removeEventListener("resize", position);
					doc.removeEventListener("scroll", position, true);
					doc.removeEventListener("pointerdown", dismiss, true);
					doc.removeEventListener("focusin", dismiss, true);
				};
			}, [open, card]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				ref: trigger,
				className: CodexQuotaButton_module_css_default.trigger,
				"data-tone": quotaTone(left, colors),
				title,
				"aria-label": title,
				"aria-expanded": open,
				"aria-haspopup": "dialog",
				onClick: () => setOpen(!open),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					width: "15",
					height: "15",
					viewBox: "0 0 16 16",
					fill: "none",
					strokeWidth: "2",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "8",
						r: "6",
						opacity: ".22"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "8",
						r: "6",
						pathLength: "100",
						strokeDasharray: `${left ?? 0} 100`,
						transform: "rotate(-90 8 8)"
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label })]
			}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Portal, {
				onKeyDownCapture: (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					event.stopPropagation();
					setOpen(false);
					trigger.current?.focus();
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: setCard,
					className: CodexQuotaButton_module_css_default.panel,
					role: "dialog",
					"aria-label": t("quota"),
					tabIndex: -1,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: CodexQuotaButton_module_css_default.row,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("quota") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								className: CodexQuotaButton_module_css_default.refresh,
								type: "button",
								"aria-disabled": busy,
								onClick: busy ? void 0 : refresh,
								children: t(busy ? "refreshing" : "refresh")
							})]
						}),
						ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaWindows, {
							windows: ready.windows,
							t,
							colors
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: CodexQuotaButton_module_css_default.note,
							role: "status",
							children: busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("progress", { "aria-label": t("refreshing") }) : ready ? `${t("refreshed")} ${new Date(ready.checkedAt).toLocaleTimeString()}` : status
						})
					]
				})
			})] });
		}
		//#endregion
		//#region \0codex-css:src/client/CodexSignIn.module.css.mjs
		const css = ".NEjy1a_root{flex-direction:column;gap:10px;display:flex}.NEjy1a_head{align-items:center;gap:8px;min-height:24px;display:flex}.NEjy1a_title{color:var(--dsw-alias-label-primary);font-size:13px;line-height:22px}.NEjy1a_headSpacer{flex:1}.NEjy1a_body{flex-direction:column;gap:6px;display:flex}.NEjy1a_row{align-items:baseline;gap:8px;font-size:13px;line-height:22px;display:flex}.NEjy1a_label{color:var(--dsw-alias-label-tertiary);flex:none;min-width:56px}.NEjy1a_value{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;min-width:0}.NEjy1a_hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.NEjy1a_error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}.NEjy1a_notice{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}.NEjy1a_done{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-label-secondary));font-size:12px;line-height:18px}.NEjy1a_actions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.NEjy1a_signedIn{gap:16px;width:min(100%,640px);min-width:0;display:grid}.NEjy1a_quota{border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1);min-width:0;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;gap:12px;padding:14px 16px;font-size:13px;line-height:1.5;display:grid}.NEjy1a_quotaHead{flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;display:flex}.NEjy1a_quota progress{width:100%;height:5px;accent-color:var(--dsw-alias-brand-primary)}.NEjy1a_windows{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px 24px;display:grid}.NEjy1a_colorSetting{border-top:1px solid var(--dsw-alias-border-l1);cursor:pointer;justify-content:space-between;align-items:center;gap:12px;padding-top:12px;display:flex}.NEjy1a_colorSetting>span{gap:2px;display:grid}.NEjy1a_colorSetting input{-webkit-appearance:none;appearance:none;box-sizing:border-box;background:var(--dsw-alias-state-idle-primary);cursor:pointer;border:0;border-radius:12px;flex:none;width:34px;height:20px;margin:0;padding:3px}.NEjy1a_colorSetting input:before{content:\"\";background:var(--dsw-alias-bg-layer-1);border-radius:50%;width:14px;height:14px;display:block}.NEjy1a_colorSetting input:checked{background:var(--dsw-alias-brand-primary)}.NEjy1a_colorSetting input:checked:before{transform:translate(14px)}.NEjy1a_colorSetting input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}@media (forced-colors:active){.NEjy1a_colorSetting input{-webkit-appearance:auto;appearance:auto}.NEjy1a_colorSetting input:before{display:none}}.NEjy1a_device{flex-direction:column;gap:6px;display:flex}.NEjy1a_code{background:var(--dsw-alias-bg-module-platform,var(--dsw-alias-bg-layer-2));border:1px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);color:var(--dsw-alias-label-primary);letter-spacing:3px;align-self:flex-start;padding:6px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:20px;font-weight:600}.NEjy1a_link{color:var(--dsw-alias-brand-primary);overflow-wrap:anywhere;font-size:12px;text-decoration:none}.NEjy1a_link:hover{text-decoration:underline}.NEjy1a_choices{flex-direction:column;gap:6px;display:flex}.NEjy1a_choice{text-align:left;flex-direction:column;align-items:flex-start;gap:1px;display:flex}.NEjy1a_choiceHint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.NEjy1a_answerRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.NEjy1a_answerRow>:first-child{flex:1;min-width:180px}.NEjy1a_spin{flex:none;animation:1s linear infinite NEjy1a_spin}@keyframes NEjy1a_spin{to{transform:rotate(360deg)}}";
		const tagId = "dsh-codex-oauth/CodexSignIn.module.css";
		if (typeof document !== "undefined") {
			const existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]");
			const tag = existing ?? document.createElement("style");
			if (tag.textContent !== css) tag.textContent = css;
			if (!existing) {
				tag.dataset.plugin = "dsh-codex-oauth";
				tag.dataset.pluginCss = tagId;
				document.head.appendChild(tag);
			}
		}
		var CodexSignIn_module_css_default = {
			"actions": "NEjy1a_actions",
			"answerRow": "NEjy1a_answerRow",
			"body": "NEjy1a_body",
			"choice": "NEjy1a_choice",
			"choiceHint": "NEjy1a_choiceHint",
			"choices": "NEjy1a_choices",
			"code": "NEjy1a_code",
			"colorSetting": "NEjy1a_colorSetting",
			"device": "NEjy1a_device",
			"done": "NEjy1a_done",
			"error": "NEjy1a_error",
			"head": "NEjy1a_head",
			"headSpacer": "NEjy1a_headSpacer",
			"hint": "NEjy1a_hint",
			"label": "NEjy1a_label",
			"link": "NEjy1a_link",
			"notice": "NEjy1a_notice",
			"quota": "NEjy1a_quota",
			"quotaHead": "NEjy1a_quotaHead",
			"root": "NEjy1a_root",
			"row": "NEjy1a_row",
			"signedIn": "NEjy1a_signedIn",
			"spin": "NEjy1a_spin",
			"title": "NEjy1a_title",
			"value": "NEjy1a_value",
			"windows": "NEjy1a_windows"
		};
		//#endregion
		//#region src/client/CodexSignIn.tsx
		/**
		* The Codex sign-in section and its signed-in quota panel.
		*
		* Account facts come from `status()`; `quota()` tests the usage endpoint. The card renders the
		* four states a user can be in: not signed in, signing in (which includes
		* whatever question the flow is currently asking), signed in, and unable to
		* sign in at all. It never holds a credential and never sees a token.
		*
		* The polling is deliberate and bounded: it runs only while an attempt is in
		* flight, at a little over a second, and stops the moment the flow settles.
		* The alternative — a stream or event channel — needs a hand-written
		* descriptor for a non-unary method, and a wrong descriptor there fails at
		* mount rather than at runtime, which is a worse trade for a flow whose whole
		* interactive window is a couple of minutes.
		*
		* @module dsh-codex-oauth/client/CodexSignIn
		*/
		/** How often a running attempt is re-read. Short enough to feel live. */
		const POLL_MS = 1200;
		/**
		* How often to look for the namespace, and how many times before giving up.
		*
		* The namespace is created in this same page, moments after `$mount` resolves,
		* so a couple of seconds is already generous. The budget is deliberately short:
		* a card stuck on "connecting" is the same silence the give-up state exists to
		* remove, and two seconds of it is a diagnostic rather than a hang.
		*/
		const CONNECT_MS = 250;
		const CONNECT_ATTEMPTS = 8;
		/** The phase an attempt is in, defaulted so the first render has one. */
		function phaseOf(status) {
			return status?.attempt.phase ?? "idle";
		}
		/**
		* Render the sign-in surface.
		* @param props - the mounted Remote namespace and the bound dictionary.
		* @returns the card.
		*/
		function CodexSignIn({ getApi, t, store }) {
			const [remote, setRemote] = (0, react.useState)("connecting");
			const [status, setStatus] = (0, react.useState)(null);
			const [flash, setFlash] = (0, react.useState)(null);
			const [answer, setAnswer] = (0, react.useState)("");
			const [copied, setCopied] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const mounted = (0, react.useRef)(true);
			(0, react.useEffect)(() => {
				mounted.current = true;
				console.info("[dsh-codex-oauth] card mounted in its settings section");
				return () => {
					mounted.current = false;
				};
			}, []);
			/**
			* Re-read the whole state. Never throws at the caller.
			* @returns the status, or null when the host is not reachable yet.
			*/
			const reload = (0, react.useCallback)(async () => {
				const api = getApi();
				if (api === void 0) {
					if (mounted.current) setRemote((phase) => phase === "missing" ? phase : "connecting");
					return null;
				}
				if (mounted.current) setRemote("ready");
				try {
					const next = unwrap(await api.status());
					if (mounted.current) setStatus(next);
					return next;
				} catch (error) {
					if (mounted.current) setFlash({
						tone: "error",
						text: messageOf(error)
					});
					return null;
				}
			}, [getApi]);
			(0, react.useEffect)(() => {
				if (remote !== "connecting") return void 0;
				let cancelled = false;
				let attempts = 0;
				let timer = null;
				const tick = async () => {
					const next = await reload();
					if (cancelled || next !== null) return;
					attempts += 1;
					if (attempts >= CONNECT_ATTEMPTS) {
						setRemote("missing");
						console.warn(`[dsh-codex-oauth] the ${NAMESPACE} Remote namespace never appeared`);
						return;
					}
					timer = setTimeout(() => {
						tick();
					}, CONNECT_MS);
				};
				tick();
				return () => {
					cancelled = true;
					if (timer !== null) clearTimeout(timer);
				};
			}, [remote, reload]);
			const phase = phaseOf(status);
			const signedIn = status?.signedIn;
			const previous = (0, react.useRef)(signedIn);
			(0, react.useLayoutEffect)(() => {
				if (previous.current !== void 0 && previous.current !== signedIn) store.authChanged(Boolean(signedIn));
				previous.current = signedIn;
			}, [signedIn, store]);
			(0, react.useEffect)(() => {
				if (phase !== "running") return void 0;
				let cancelled = false;
				let timer = null;
				const tick = async () => {
					const next = await reload();
					if (cancelled) return;
					if (next === null) return;
					if (next.attempt.phase === "running") {
						timer = setTimeout(() => {
							tick();
						}, POLL_MS);
						return;
					}
					setBusy(false);
					if (next.attempt.phase === "authorized") setFlash({
						tone: "done",
						text: t("done")
					});
					else if (next.attempt.phase === "cancelled") setFlash({
						tone: "notice",
						text: t("cancelled")
					});
				};
				timer = setTimeout(() => {
					tick();
				}, POLL_MS);
				return () => {
					cancelled = true;
					if (timer !== null) clearTimeout(timer);
				};
			}, [
				phase,
				reload,
				t
			]);
			/** Run one host action, surfacing whatever it says. */
			const run = (0, react.useCallback)(async (action) => {
				const api = getApi();
				if (api === void 0) {
					setRemote("missing");
					return;
				}
				setBusy(true);
				setFlash(null);
				try {
					await action(api);
				} catch (error) {
					setFlash({
						tone: "error",
						text: messageOf(error)
					});
				} finally {
					if (mounted.current) setBusy(false);
				}
			}, [getApi]);
			const pendingOpen = (0, react.useRef)(false);
			const start = () => {
				run(async (api) => {
					const attempt = unwrap(await api.signIn());
					pendingOpen.current = attempt.phase === "running";
					setAnswer("");
					await reload();
					if (attempt.phase === "failed") setFlash({
						tone: "error",
						text: attempt.error ?? t("failed")
					});
				});
			};
			const send = (value) => {
				run(async (api) => {
					unwrap(await api.answer(value));
					setAnswer("");
					await reload();
				});
			};
			const cancel = () => {
				pendingOpen.current = false;
				run(async (api) => {
					unwrap(await api.cancel());
					setFlash({
						tone: "notice",
						text: t("cancelled")
					});
					await reload();
				});
			};
			const signOut = () => {
				if (!window.confirm(t("signOutConfirm"))) return;
				run(async (api) => {
					setStatus(unwrap(await api.signOut()));
					setFlash(null);
				});
			};
			/** Copy one string, marking which control did it for the acknowledgement. */
			const copy = (0, react.useCallback)((what, value) => {
				navigator.clipboard?.writeText(value).then(() => {
					if (!mounted.current) return;
					setCopied(what);
					setTimeout(() => {
						if (mounted.current) setCopied("");
					}, 1500);
				}).catch((error) => {
					if (mounted.current) setFlash({
						tone: "error",
						text: messageOf(error)
					});
				});
			}, []);
			(0, react.useEffect)(() => {
				if (!pendingOpen.current) return;
				if (status?.attempt.phase !== "running" || status.signedIn) {
					pendingOpen.current = false;
					return;
				}
				const notice = status.attempt.notice;
				if (notice?.url == null) return;
				pendingOpen.current = false;
				if (notice.code != null) return;
				try {
					window.open(notice.url, "_blank", "noopener,noreferrer");
				} catch {}
			}, [status]);
			const running = phase === "running";
			const ready = status?.ready !== false;
			const canSignIn = ready && status?.flowAvailable === true;
			const attempt = status?.attempt ?? null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.root,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: CodexSignIn_module_css_default.head,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: CodexSignIn_module_css_default.title,
								children: t("title")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: CodexSignIn_module_css_default.headSpacer }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, { state: signedIn ? "done" : running ? "ongoing" : "idle" }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: CodexSignIn_module_css_default.hint,
								children: running ? t("signingIn") : signedIn ? t("signedIn") : t("signedOut")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: CodexSignIn_module_css_default.body,
						children: [
							remote === "missing" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CodexSignIn_module_css_default.error,
								children: t("namespaceMissing")
							}) : status === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CodexSignIn_module_css_default.hint,
								children: remote === "connecting" ? t("connecting") : t("checking")
							}) : !ready ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CodexSignIn_module_css_default.error,
								children: t("seamsMissing")
							}) : signedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: CodexSignIn_module_css_default.row,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.label,
										children: t("account")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.value,
										children: status.accountId ?? t("unknown")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: CodexSignIn_module_css_default.row,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.label,
										children: t("plan")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.value,
										children: planLabel(status.planType, t)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: CodexSignIn_module_css_default.row,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.label,
										children: t("expires")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: CodexSignIn_module_css_default.value,
										children: timeLabel(status.expiresAt, t)
									})]
								})
							] }) : running && attempt !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AttemptBody, {
								attempt,
								t,
								onCopy: copy,
								copied,
								answer,
								onAnswerChange: setAnswer,
								onSend: send,
								busy
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CodexSignIn_module_css_default.hint,
								children: status.flowAvailable ? t("signInHint") : t("flowMissing")
							}),
							status !== null && status.routeConfigured === false ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: CodexSignIn_module_css_default.error,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("routeMissingTitle") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("br", {}),
									t("routeMissing")
								]
							}) : null,
							phase === "failed" && attempt?.error != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CodexSignIn_module_css_default.error,
								children: `${t("failed")}：${attempt.error}`
							}) : null,
							flash === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: flash.tone === "error" ? CodexSignIn_module_css_default.error : flash.tone === "done" ? CodexSignIn_module_css_default.done : CodexSignIn_module_css_default.notice,
								children: flash.text
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: CodexSignIn_module_css_default.actions,
						children: [!ready || remote !== "ready" ? null : signedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SignedInActions, {
							store,
							t,
							signingOut: busy,
							signOut
						}) : running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							disabled: busy,
							onClick: cancel,
							children: t("cancel")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							size: "sm",
							disabled: busy || !canSignIn,
							icon: busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconLoadingOutlineRegular, {
								size: 16,
								className: CodexSignIn_module_css_default.spin
							}) : void 0,
							onClick: start,
							children: busy ? t("working") : t("signIn")
						}), !running && !signedIn && ready && remote === "ready" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							disabled: busy,
							onClick: () => {
								reload();
							},
							children: t("retry")
						}) : null]
					})
				]
			});
		}
		function SignedInActions({ store, t, signingOut, signOut }) {
			const { ready, error, busy, refresh, colors, unsaved, setColors } = useQuota(store);
			const colorHint = (0, react.useId)();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.signedIn,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: CodexSignIn_module_css_default.actions,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							disabled: busy || signingOut,
							onClick: refresh,
							children: t("testConnection")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							disabled: signingOut,
							onClick: signOut,
							children: t("signOut")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: CodexSignIn_module_css_default.notice,
							children: t("testHint")
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
					className: CodexSignIn_module_css_default.quota,
					"aria-label": t("quota"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: CodexSignIn_module_css_default.quotaHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("quota") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								role: "status",
								className: busy ? CodexSignIn_module_css_default.notice : error ? CodexSignIn_module_css_default.error : CodexSignIn_module_css_default.done,
								children: busy ? t("testing") : error ? t(error) : ready && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [t("quotaConnected"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: CodexSignIn_module_css_default.notice,
									children: [
										" · ",
										t("refreshed"),
										" ",
										new Date(ready.checkedAt).toLocaleTimeString()
									]
								})] })
							})]
						}),
						busy && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("progress", { "aria-label": t("testing") }),
						ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: CodexSignIn_module_css_default.windows,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaWindows, {
								windows: ready.windows,
								t,
								colors
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: CodexSignIn_module_css_default.colorSetting,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("quotaColors"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								id: colorHint,
								className: CodexSignIn_module_css_default.notice,
								children: t("quotaColorsHint")
							})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "checkbox",
								role: "switch",
								"aria-label": t("quotaColors"),
								"aria-describedby": colorHint,
								checked: colors,
								onChange: (event) => setColors(event.currentTarget.checked)
							})]
						}),
						unsaved && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							role: "status",
							className: CodexSignIn_module_css_default.notice,
							children: t("colorUnsaved")
						})
					]
				})]
			});
		}
		/** The body of a running attempt: what the flow last said, and what it asks. */
		function AttemptBody(props) {
			const { attempt, t, answer, busy, copied, onCopy, onAnswerChange, onSend } = props;
			const notice = attempt.notice;
			const prompt = attempt.prompt;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [notice?.code != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.device,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexSignIn_module_css_default.hint,
						children: notice.message.length > 0 ? notice.message : t("stepInBrowser")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
						className: CodexSignIn_module_css_default.code,
						children: notice.code
					}),
					notice.url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						className: CodexSignIn_module_css_default.link,
						href: notice.url,
						target: "_blank",
						rel: "noreferrer",
						children: notice.url
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexSignIn_module_css_default.actions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 16 }),
							onClick: () => onCopy("code", notice.code ?? ""),
							children: copied === "code" ? t("copied") : t("copyCode")
						})
					})
				]
			}) : notice?.url != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.device,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: CodexSignIn_module_css_default.hint,
					children: t("browserOpening")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: CodexSignIn_module_css_default.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						className: CodexSignIn_module_css_default.link,
						href: notice.url,
						target: "_blank",
						rel: "noreferrer",
						children: t("openPage")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconLinkOutlineRegular, { size: 16 }),
						onClick: () => onCopy("link", notice.url ?? ""),
						children: copied === "link" ? t("copied") : t("copyLink")
					})]
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: CodexSignIn_module_css_default.hint,
				children: notice?.message != null && notice.message.length > 0 ? notice.message : t("signingIn")
			}), prompt === null ? null : prompt.kind === "select" && prompt.options !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.choices,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: CodexSignIn_module_css_default.hint,
					children: prompt.message
				}), prompt.options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy,
					className: CodexSignIn_module_css_default.choice,
					onClick: () => onSend(option.id),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: option.label }), option.description === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: CodexSignIn_module_css_default.choiceHint,
						children: option.description
					})]
				}, option.id))]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CodexSignIn_module_css_default.choices,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: CodexSignIn_module_css_default.hint,
					children: prompt.message
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: CodexSignIn_module_css_default.answerRow,
					onSubmit: (event) => {
						event.preventDefault();
						onSend(answer);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
						type: prompt.kind === "secret" ? "password" : "text",
						value: answer,
						placeholder: prompt.placeholder ?? "",
						"aria-label": prompt.message,
						onChange: (event) => onAnswerChange(event.target.value)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						type: "submit",
						variant: "outline",
						size: "sm",
						disabled: busy,
						children: t("submit")
					})]
				})]
			})] });
		}
		/**
		* The two tiers the subscription copy names, so they read as products.
		*
		* Everything else is deliberately not translated: those values are the
		* vendor's own tier identifiers, and putting a localised product name on one
		* would be inventing a plan that may not exist.
		*/
		const PLAN_MESSAGE = {
			plus: "planPlus",
			pro: "planPro"
		};
		/**
		* The plan tier, as something a person can read.
		*
		* The claim is an internal identifier — `self_serve_business_prolite` is a real
		* one — and printing it verbatim makes a working card look broken. Known tiers
		* get their product name; the rest are formatted from the identifier itself
		* (separators to spaces, words capitalised), which is presentation, not a claim
		* about what the plan is called.
		*/
		function planLabel(planType, t) {
			if (planType === null) return t("unknown");
			const message = PLAN_MESSAGE[planType];
			if (message !== void 0) return t(message);
			return planType.split(/[_-]+/).filter((word) => word.length > 0).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
		}
		/** An absolute expiry, or "unknown" when the grant carried none. */
		function timeLabel(expiresAt, t) {
			if (expiresAt === null || expiresAt <= 0) return t("unknown");
			return new Date(expiresAt).toLocaleString();
		}
		/** The message of a caught value, whatever it turned out to be. */
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		/**
		* The host module's members this card renders.
		*
		* They arrive through the page's platform seed table rather than through a
		* package this bundle can check at build time, so a host that renamed or
		* dropped one would hand the card an `undefined` component and the throw would
		* blank the whole settings dialog. The entry checks this list first and skips
		* registration instead — the card going missing is a smaller failure than the
		* page going missing.
		*/
		const REQUIRED_PRIMITIVES = [
			"Button",
			"Input",
			"StateDot",
			"IconCopyOutlineRegular",
			"IconLinkOutlineRegular",
			"IconLoadingOutlineRegular"
		];
		//#endregion
		//#region src/client/ErrorBoundary.tsx
		/**
		* Keep one throwing card from taking the settings dialog with it.
		*
		* A slot entry's component is rendered by the host's own tree, so an exception
		* during render propagates into the dialog that owns the slot and the user
		* loses the whole page — not just this card. The boundary is deliberately the
		* smallest thing that can work: it renders the failure in place, in the
		* card's own words, and offers nothing it cannot deliver.
		*
		* @module dsh-codex-oauth/client/ErrorBoundary
		*/
		/**
		* Render `children`, or the failure that replaced them.
		*
		* React only routes render-time throws to the nearest boundary in the same
		* tree; this is that boundary for one card, and it is per-entry so a broken
		* Codex card cannot affect any other provider's row.
		*/
		var CardErrorBoundary = class extends react.Component {
			state = { message: null };
			/**
			* @param error - what the subtree threw.
			* @returns the state that replaces the subtree.
			*/
			static getDerivedStateFromError(error) {
				return { message: error instanceof Error ? error.message : String(error) };
			}
			/**
			* Report the failure where a developer can see it.
			* @param error - what the subtree threw.
			* @param info - React's component stack.
			*/
			componentDidCatch(error, info) {
				console.warn("[dsh-codex-oauth] the Codex sign-in card failed to render", error, info.componentStack);
			}
			/**
			* @returns the card, or its failure notice.
			*/
			render() {
				const { labels, children } = this.props;
				const { message } = this.state;
				if (message === null) return children;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: CodexSignIn_module_css_default.root,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexSignIn_module_css_default.error,
						children: `${labels.title}：${message}`
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: CodexSignIn_module_css_default.actions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: CodexSignIn_module_css_default.hint,
							onClick: () => this.setState({ message: null }),
							children: labels.retry
						})
					})]
				});
			}
		};
		//#endregion
		//#region src/client/locales.ts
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
		const NS = "codex-oauth";
		const zh = {
			nav: "Codex 登录",
			quota: "Codex 剩余额度",
			quotaColors: "颜色随用量变化",
			quotaColorsHint: "剩余超过 50% 为绿色，降至 50% 变橙，降至 20% 变红。",
			colorUnsaved: "无法保存颜色设置，本次选择仅在当前页面生效。",
			testConnection: "测试连接",
			testHint: "测试仅查询额度，不发送模型请求。",
			testing: "正在测试连接…",
			quotaConnected: "额度接口连接成功",
			remaining: "剩余",
			primary: "主要额度",
			secondary: "次要额度",
			day: "天",
			hour: "小时",
			minute: "分钟",
			second: "秒",
			resetsIn: "距重置",
			resetDue: "等待额度更新",
			noReset: "暂未提供重置时间",
			refreshed: "更新于",
			refresh: "刷新额度",
			refreshing: "正在刷新…",
			quotaSignedOut: "请在「设置 → Codex 登录」中登录。",
			quotaExpired: "授权已过期。使用 Codex 后刷新额度，或重新登录。",
			quotaLimited: "查询过于频繁，请稍后刷新。",
			quotaUnavailable: "暂时无法读取额度，请稍后刷新。",
			title: "OpenAI Codex",
			subtitle: "ChatGPT Plus / Pro 订阅",
			signedIn: "已登录",
			signedOut: "未登录",
			account: "账号",
			plan: "套餐",
			expires: "登录有效期至",
			unknown: "未知",
			planPlus: "Plus",
			planPro: "Pro",
			signIn: "使用 ChatGPT 账号登录",
			signInHint: "用已有的 ChatGPT 订阅登录，不需要 API Key。",
			signingIn: "等待浏览器完成登录…",
			stepInBrowser: "在浏览器里打开下面的地址，输入设备代码：",
			openPage: "打开授权页面",
			copyCode: "复制代码",
			copyLink: "复制链接",
			copied: "已复制",
			browserOpening: "请在浏览器中完成授权。如果页面未打开，点击下方链接，或复制链接后手动打开。",
			submit: "提交",
			cancel: "取消登录",
			signOut: "退出登录",
			signOutConfirm: "退出后需要重新登录才能继续使用 Codex 模型。确定退出吗？",
			checking: "正在读取登录状态…",
			connecting: "正在连接 Harness…",
			namespaceMissing: "连不上 Harness 的登录服务（codexAuth）。插件已加载，但主进程没有把接口挂上——请把控制台里 [dsh-codex-oauth] 开头的日志发出来。",
			working: "处理中…",
			done: "登录成功。",
			cancelled: "已取消登录，没有产生任何凭证。",
			failed: "登录没有完成",
			seamsMissing: "Harness 的授权或凭证服务没有挂载，这台机器上无法完成登录。",
			flowMissing: "当前的 Harness 版本没有为 Codex 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 openai-codex。",
			routeMissingTitle: "Codex 路由尚未在配置里声明",
			routeMissing: "登录本身可以完成，但 Harness 还不会把请求发给 Codex——profile 里缺少 llm-pi-ai 的 providers[\"openai-codex\"]。在「模型」设置里添加该供应商（留空即用订阅登录，不需要 API Key），然后回到这里。",
			retry: "重试"
		};
		const en = {
			nav: "Codex sign-in",
			quota: "Codex remaining quota",
			quotaColors: "Color by usage",
			quotaColorsHint: "Green above 50% remaining, orange at 50%, red at 20% or less.",
			colorUnsaved: "Could not save this setting. It applies only to the current page.",
			testConnection: "Test connection",
			testHint: "The test checks quota without sending a model request.",
			testing: "Testing connection…",
			quotaConnected: "Quota service connected",
			remaining: "Remaining",
			primary: "Primary limit",
			secondary: "Secondary limit",
			day: "d",
			hour: "h",
			minute: "m",
			second: "s",
			resetsIn: "Resets in",
			resetDue: "Awaiting updated quota",
			noReset: "Reset time unavailable",
			refreshed: "Updated",
			refresh: "Refresh quota",
			refreshing: "Refreshing…",
			quotaSignedOut: "Sign in under Settings → Codex sign-in.",
			quotaExpired: "Authorization expired. Refresh after using Codex or sign in again.",
			quotaLimited: "Too many requests. Refresh later.",
			quotaUnavailable: "Quota unavailable. Refresh later.",
			title: "OpenAI Codex",
			subtitle: "ChatGPT Plus / Pro subscription",
			signedIn: "Signed in",
			signedOut: "Not signed in",
			account: "Account",
			plan: "Plan",
			expires: "Sign-in valid until",
			unknown: "Unknown",
			planPlus: "Plus",
			planPro: "Pro",
			signIn: "Sign in with ChatGPT",
			signInHint: "Uses the ChatGPT subscription you already have. No API key needed.",
			signingIn: "Waiting for the browser to finish…",
			stepInBrowser: "Open this address in your browser and enter the device code:",
			openPage: "Open authorization page",
			copyCode: "Copy code",
			copyLink: "Copy link",
			copied: "Copied",
			browserOpening: "Finish authorization in your browser. If the page did not open, use the link below or copy it.",
			submit: "Submit",
			cancel: "Cancel sign-in",
			signOut: "Sign out",
			signOutConfirm: "After signing out you will need to sign in again to use Codex models. Sign out?",
			checking: "Reading sign-in state…",
			connecting: "Connecting to Harness…",
			namespaceMissing: "Cannot reach the Harness sign-in service (codexAuth). The plugin loaded, but the host did not publish the interface — please share the console lines starting with [dsh-codex-oauth].",
			working: "Working…",
			done: "Signed in successfully.",
			cancelled: "Sign-in cancelled. Nothing was stored.",
			failed: "Sign-in did not finish",
			seamsMissing: "This Harness has no authorization or credential service mounted, so signing in is not possible here.",
			flowMissing: "This Harness build registered no sign-in flow for Codex, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no openai-codex.",
			routeMissingTitle: "The Codex route is not declared yet",
			routeMissing: "Signing in will work, but Harness still will not route requests to Codex: the profile declares no providers[\"openai-codex\"] for llm-pi-ai. Add that provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.",
			retry: "Retry"
		};
		/**
		* Bind one dictionary lookup to a locale service.
		*
		* The service's own `bind` returns a function typed against an open string
		* key; this narrows it so a typo in a key is caught at build time instead.
		* @param bind - the dictionary lookup the locale service returned.
		* @returns a lookup restricted to {@link MessageKey}.
		*/
		function bindMessages(bind) {
			return (key) => bind(key);
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* dsh-codex-oauth — browser entry.
		*
		* ## The seat
		*
		* The card is its own `settings.section`, so it appears in the settings sidebar
		* as **Codex sign-in**.
		*
		* It was first written into `settings.models.provider-card`, the keyed slot the
		* Models page renders inside each provider row. That seat is contextually right
		* and was rejected on contact with a user: those rows are the API-key editor,
		* and a subscription sign-in sitting inside one reads as part of that editor —
		* as if the ChatGPT login were an alternative way to fill in the same field. It
		* is not; it is a different thing that happens to configure the same route.
		*
		* The section seat also drops a whole class of silent failure. The provider-card
		* seat is keyed by the row's `settingsNs` (`llm-pi-ai`, derived from the loader
		* entry id), so a profile that renames that row loses the card with no error
		* anywhere; and the row itself only exists once the route is declared. A
		* section is declared by the shell and keyed by nothing.
		*
		* One host-contract fact this file still depends on:
		*
		* - The page's module table — not a package this bundle could depend on — is
		*   where `@deepseek-ai/dsh-client-ui-primitives` comes from (it is one of the
		*   platform seed words). The gate below turns a host that renamed one of the
		*   primitives into a missing card instead of a blank settings dialog.
		*
		* ## Why registration does not wait for the Remote namespace
		*
		* The first version nested the slot registration inside
		* `ctx.inject(['remote.codexAuth'], …)`, so nothing was registered until
		* `$mount` had resolved and the namespace service existed. That is one async
		* step too many in front of the only thing the user can see: if the mount fails
		* — for any reason, including one this plugin has not anticipated — the plugin
		* produces no card, no entry and no explanation. Silence is indistinguishable
		* from "not installed", and it is the worst available outcome.
		*
		* Registration now depends only on `slots` and `locale`, both declared in
		* `inject` above. The card resolves the namespace lazily through `ctx.get` and
		* says what it is waiting for while it does, so every failure has a visible
		* shape. The breadcrumbs below exist for the same reason: they make the console
		* answer "did this bundle even run".
		*
		* @module dsh-codex-oauth/client
		*/
		/** This plugin's own name. Also the prefix of every line this file logs. */
		const name = "codex-oauth";
		/** Prefix for the breadcrumbs; grepping the console for it finds all of them. */
		const TAG = "[dsh-codex-oauth]";
		const inject = [
			"slots",
			"locale",
			"remote"
		];
		/** The slot: one page in the settings sidebar. */
		const SLOT = "settings.section";
		const TOOLBAR = "conversation.input.right";
		/** This section's id, and the order it takes among the built-in sections. */
		const SECTION_ID = "codex-oauth";
		const SECTION_ORDER = 14;
		/**
		* Register the card.
		* @param ctx - the client context carrying the slots, locale and remote seams.
		*/
		function apply(ctx) {
			console.info(`${TAG} client apply`);
			const missing = missingPrimitives(_deepseek_ai_dsh_client_ui_primitives);
			if (missing.length > 0) {
				console.warn(`${TAG} this host's ui-primitives module is missing ${missing.join(", ")}; the Codex sign-in card is disabled rather than allowed to blank the settings dialog`);
				return;
			}
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "codex-oauth: dictionaries");
			const lookup = ctx.locale.bind(NS);
			const t = bindMessages(lookup);
			const getApi = () => ctx.get(`remote.${NAMESPACE}`);
			const store = createQuotaStore(async () => {
				const api = getApi();
				return api ? unwrap(await api.quota()) : { state: "unavailable" };
			});
			ctx.effect(() => {
				let dispose;
				let unloaded = false;
				ctx.remote.$mount(CONTRIBUTION).then((off) => {
					console.info(`${TAG} Remote namespace ${JSON.stringify(NAMESPACE)} mounted`);
					if (unloaded) off();
					else dispose = off;
				}).catch((error) => {
					console.warn(`${TAG} could not mount the ${NAMESPACE} Remote namespace`, error);
				});
				return async () => {
					unloaded = true;
					await dispose?.();
				};
			}, "codex-oauth: Remote contribution");
			ctx.slots.inject(SLOT, () => {
				console.info(`${TAG} slot ${JSON.stringify(SLOT)} is declared; adding the ${SECTION_ID} section`);
				return ctx.slots.register({
					name: SLOT,
					id: SECTION_ID,
					order: SECTION_ORDER,
					label: () => lookup("nav"),
					locale: NS,
					inject: () => ({ t: lookup })
				}, () => (0, react.createElement)(CardErrorBoundary, { labels: {
					title: t("failed"),
					retry: t("retry")
				} }, (0, react.createElement)(CodexSignIn, {
					getApi,
					t,
					store
				})));
			});
			ctx.inject([`remote.${NAMESPACE}`], (scoped) => {
				scoped.slots.inject(TOOLBAR, () => scoped.slots.register({
					name: TOOLBAR,
					id: "codex-quota",
					order: 90,
					locale: NS,
					label: () => t("quota")
				}, (props) => (0, react.createElement)(CodexQuotaButton, {
					...props,
					store,
					t
				})));
			});
		}
		/**
		* Which primitives this bundle renders that the host module does not export.
		* @param mod - the host's ui-primitives module.
		* @returns the missing member names, empty when the host is compatible.
		*/
		function missingPrimitives(mod, required = REQUIRED_PRIMITIVES) {
			return required.filter((member) => mod[member] === void 0);
		}
		//#endregion
		exports.REQUIRED_PRIMITIVES = REQUIRED_PRIMITIVES;
		exports.apply = apply;
		exports.inject = inject;
		exports.missingPrimitives = missingPrimitives;
		exports.name = name;
		return module.exports;
	}
});
