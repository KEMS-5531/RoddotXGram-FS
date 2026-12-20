import { a as useRoute, b as useToast, c as useAuth, d as createError, u as useHead, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink, e as ssrRenderList } from '../virtual/entry.mjs';
import { u as useUnread } from './useUnread-Be5WXzmx.mjs';
import { u as useConversations } from './useConversations-CbEjPKaw.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { U as UserAvatar_default, i as isNewDay, d as dayLabel, b as formatTime } from './UserAvatar-Kmy5339Z.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { q as defineComponent, Y as withAsyncContext, Z as watch, v as ssrRenderAttrs, w as mergeProps, z as withCtx, g as ssrRenderComponent, j as createVNode, u as unref, x as ssrInterpolate, G as ssrRenderClass, _ as includeBooleanAttr, y as computed, E as ref, S as nextTick, W as useSSRContext } from '../_/vue.mjs';
import 'node:http';
import 'node:https';
import '../nitro/nitro.mjs';
import 'unhead/server';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'nostics';
import 'devalue';
import 'vue-router';

// app/pages/messages/[id].vue?vue&type=script&setup=true&lang.ts
var _id__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[id]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		useToast();
		const { user, isAdmin } = useAuth();
		useUnread();
		useConversations();
		const withId = computed(() => typeof route.query.with === "string" ? route.query.with.trim() : "");
		const conversationUrl = computed(() => `/api/messages/with/${route.params.id}${withId.value ? `?with=${encodeURIComponent(withId.value)}` : ""}`);
		const { data, error } = ([__temp, __restore] = withAsyncContext(() => useFetch(() => conversationUrl.value, "$0wZ19OwZQl")), __temp = await __temp, __restore(), __temp);
		if (error.value || !data.value) throw createError({
			statusCode: 404,
			statusMessage: "Conversation introuvable",
			fatal: true
		});
		const peer = computed(() => data.value.peer);
		const peer2 = computed(() => data.value.peer2 ?? null);
		const messages = computed(() => data.value.messages);
		const pairIncludesMe = computed(() => !peer2.value || peer.value.id === user.value?.id || peer2.value.id === user.value?.id);
		useHead({ title: () => peer2.value ? `Conversation ${data.value?.peer.pseudo ?? ""} ↔ ${peer2.value.pseudo}` : `Conversation avec ${data.value?.peer.pseudo ?? "un membre"}` });
		function messageAuthor(message) {
			if (peer2.value) return message.senderId === peer.value.id ? peer.value : peer2.value;
			return peer.value;
		}
		const feedEl = ref(null);
		const text = ref("");
		const sending = ref(false);
		function scrollToBottom(smooth = false) {
			nextTick(() => {
				const el = feedEl.value;
				if (!el) return;
				el.scrollTo({
					top: el.scrollHeight,
					behavior: smooth ? "smooth" : "auto"
				});
			});
		}
		watch(() => messages.value.length, (next, previous) => {
			if (next > previous) scrollToBottom(true);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex h-[70dvh] max-h-[760px] min-h-[440px] flex-col" }, _attrs))}><header class="flex items-center gap-3 border-b border-base-300 px-4 py-3 sm:px-5">`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/messages",
				class: "p-1.5 lg:hidden",
				"aria-label": "Retour aux conversations"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(ssrRenderComponent(AppIcon_default, {
						name: "arrow-left",
						size: 18
					}, null, _parent, _scopeId));
					else return [createVNode(AppIcon_default, {
						name: "arrow-left",
						size: 18
					})];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(UserAvatar_default, {
				name: unref(peer).pseudo,
				src: unref(peer).avatarUrl,
				size: "md"
			}, null, _parent));
			_push(`<div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold sm:text-base">`);
			if (unref(peer2)) _push(`<!--[-->${ssrInterpolate(unref(peer).pseudo)} <span class="text-base-content/40">↔</span> ${ssrInterpolate(unref(peer2).pseudo)}<!--]-->`);
			else _push(`<!--[-->${ssrInterpolate(unref(peer).pseudo)}<!--]-->`);
			_push(`</p><p class="truncate text-xs text-base-content/55">${ssrInterpolate(unref(peer2) ? "Conversation privée entre deux membres" : unref(peer).bio || "Membre de Roddotxgram")}</p></div>`);
			if (unref(peer2)) {
				_push(`<span class="mono hidden items-center gap-1.5 border border-accent px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-accent sm:inline-flex">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "shield",
					size: 11
				}, null, _parent));
				_push(` Modération </span>`);
			} else {
				_push(`<span class="mono hidden items-center gap-1.5 border border-base-300 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-base-content/50 sm:inline-flex">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "lock",
					size: 11
				}, null, _parent));
				_push(` Privé </span>`);
			}
			_push(`</header><div class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">`);
			if (!unref(messages).length) {
				_push(`<div class="flex h-full flex-col items-center justify-center gap-2 text-center">`);
				_push(ssrRenderComponent(UserAvatar_default, {
					name: unref(peer2) ? `${unref(peer).pseudo} ↔ ${unref(peer2).pseudo}` : unref(peer).pseudo,
					src: unref(peer).avatarUrl,
					size: "lg"
				}, null, _parent));
				_push(`<p class="display mt-2 text-2xl">${ssrInterpolate(unref(peer2) ? `${unref(peer).pseudo} ↔ ${unref(peer2).pseudo}` : `Écrire à ${unref(peer).pseudo}`)}</p><p class="max-w-xs text-xs leading-relaxed text-base-content/55">${ssrInterpolate(unref(peer2) ? "Aucun message échangé dans cette conversation." : "Seuls vous deux pouvez voir les messages de cette conversation.")}</p></div>`);
			} else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList(unref(messages), (message, index) => {
				_push(`<!--[-->`);
				if (("isNewDay" in _ctx ? _ctx.isNewDay : unref(isNewDay))(message.createdAt, unref(messages)[index - 1]?.createdAt)) _push(`<div class="mono flex items-center gap-3 py-1 text-[10px] uppercase tracking-[0.12em] text-base-content/40"><span class="h-px flex-1 bg-base-300"></span> ${ssrInterpolate(("dayLabel" in _ctx ? _ctx.dayLabel : unref(dayLabel))(message.createdAt))} <span class="h-px flex-1 bg-base-300"></span></div>`);
				else _push(`<!---->`);
				_push(`<div class="${ssrRenderClass([message.mine ? "items-end" : "items-start", "flex flex-col"])}"><div class="${ssrRenderClass([message.mine ? "flex-row-reverse" : "flex-row", "flex max-w-[85%] items-end gap-2"])}">`);
				if (!message.mine) _push(ssrRenderComponent(UserAvatar_default, {
					name: messageAuthor(message).pseudo,
					src: messageAuthor(message).avatarUrl,
					size: "xs",
					class: "mb-4"
				}, null, _parent));
				else _push(`<!---->`);
				_push(`<div class="min-w-0">`);
				if (unref(peer2) && !message.mine) _push(`<p class="mono mb-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45">${ssrInterpolate(messageAuthor(message).pseudo)}</p>`);
				else _push(`<!---->`);
				_push(`<div class="${ssrRenderClass([message.mine ? "bg-neutral text-neutral-content" : "border border-base-300 bg-base-200/40 text-base-content", "whitespace-pre-wrap break-words px-3.5 py-2.5 text-left text-sm leading-relaxed"])}">${ssrInterpolate(message.content)}</div></div></div><span class="mono mt-1 inline-flex items-center gap-2 px-1 text-[10px] text-base-content/40">${ssrInterpolate(("formatTime" in _ctx ? _ctx.formatTime : unref(formatTime))(message.createdAt))} `);
				if (message.canDelete) {
					_push(`<button type="button" class="text-base-content/40 transition-colors hover:text-error" aria-label="Supprimer ce message privé">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "trash",
						size: 12
					}, null, _parent));
					_push(`</button>`);
				} else _push(`<!---->`);
				_push(`</span></div><!--]-->`);
			});
			_push(`<!--]--></div>`);
			if (!unref(pairIncludesMe)) {
				_push(`<div class="border-t border-base-300 bg-base-200/40 p-4"><p class="flex items-start gap-2 text-xs leading-relaxed text-base-content/60">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "shield",
					size: 14,
					class: "mt-0.5 shrink-0 text-accent"
				}, null, _parent));
				_push(`<span>Lecture seule : vous consultez cette conversation en tant qu’administrateur. Vous pouvez supprimer les messages.</span></p></div>`);
			} else if (unref(user) && !unref(user).emailVerified && !unref(isAdmin)) {
				_push(`<div class="border-t border-base-300 bg-warning/5 p-4"><div class="flex flex-wrap items-center justify-between gap-3"><p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "mail",
					size: 16,
					class: "mt-0.5 shrink-0 text-warning"
				}, null, _parent));
				_push(`<span>Vérifiez votre adresse e-mail pour envoyer un message privé.</span></p>`);
				_push(ssrRenderComponent(ResendVerificationButton_default, null, null, _parent));
				_push(`</div></div>`);
			} else {
				_push(`<form class="flex items-end gap-2 border-t border-base-300 bg-base-100 p-3 sm:p-4"><label for="message-input" class="sr-only">Votre message</label><textarea id="message-input" rows="1" maxlength="1000" class="textarea max-h-32 min-h-[44px] flex-1 resize-none border-base-300 py-2.5" placeholder="Écrivez votre message…"${includeBooleanAttr(unref(sending)) ? " disabled" : ""}>${ssrInterpolate(unref(text))}</textarea><button type="submit" class="btn btn-neutral btn-square"${includeBooleanAttr(unref(sending) || !unref(text).trim()) ? " disabled" : ""} aria-label="Envoyer le message">`);
				if (unref(sending)) _push(`<span class="loading loading-spinner loading-sm"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "send",
					size: 17
				}, null, _parent));
				_push(`</button></form>`);
			}
			_push(`</div>`);
		};
	}
});
// app/pages/messages/[id].vue
var _sfc_setup = _id__vue_vue_type_script_setup_true_lang_default.setup;
_id__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/messages/[id].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _id__default = _id__vue_vue_type_script_setup_true_lang_default;

export { _id__default as default };
//# sourceMappingURL=_id_-C7Q7r6zZ.mjs.map
