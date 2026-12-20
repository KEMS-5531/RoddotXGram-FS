import { u as useHead, a as useRoute, c as useAuth, A as AppIcon_default, e as ssrRenderList, s as ssrRenderNuxtLink, N as NuxtLink, m as page_default, r as renderList, $ as $fetch$1, n as navigateTo } from '../virtual/entry.mjs';
import { u as useConversations } from './useConversations-CbEjPKaw.mjs';
import { u as useUnread } from './useUnread-Be5WXzmx.mjs';
import { A as AppModal_default, a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { U as UserAvatar_default, a as formatRelative } from './UserAvatar-Kmy5339Z.mjs';
import { q as defineComponent, Y as withAsyncContext, Z as watch, v as ssrRenderAttrs, u as unref, g as ssrRenderComponent, G as ssrRenderClass, x as ssrInterpolate, V as ssrRenderAttr, z as withCtx, j as createVNode, a5 as toDisplayString, a6 as openBlock, a7 as createBlock, O as createCommentVNode, H as createTextVNode, ac as withDirectives, J as isRef, ad as vModelText, U as Fragment, y as computed, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/messages.vue?vue&type=script&setup=true&lang.ts
var messages_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "messages",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Messages" });
		const route = useRoute();
		const { user, isAdmin } = useAuth();
		const { conversations, loading, search, load } = useConversations();
		const { refresh: refreshUnread } = useUnread();
		[__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
		const hasActive = computed(() => Boolean(route.params.id));
		const newOpen = ref(false);
		const newSearch = ref("");
		const newUsers = ref([]);
		const searching = ref(false);
		const searchError = ref("");
		let searchTimer = null;
		let conversationSearchTimer = null;
		watch(search, () => {
			if (conversationSearchTimer) clearTimeout(conversationSearchTimer);
			conversationSearchTimer = setTimeout(() => {
				load();
			}, 250);
		});
		watch(() => route.fullPath, async () => {
			if (route.path.startsWith("/messages")) {
				await load(true);
				await refreshUnread();
			}
		});
		async function fetchUsers() {
			searching.value = true;
			searchError.value = "";
			try {
				const res = await $fetch$1("/api/users", { query: { search: newSearch.value.trim() } });
				newUsers.value = res.users;
			} catch (e) {
				searchError.value = apiErrorText(e, "Impossible de charger les membres.");
			} finally {
				searching.value = false;
			}
		}
		watch(newSearch, () => {
			if (!newOpen.value) return;
			if (searchTimer) clearTimeout(searchTimer);
			searchTimer = setTimeout(fetchUsers, 250);
		});
		function startConversation(person) {
			newOpen.value = false;
			navigateTo(`/messages/${person.id}`);
		}
		function conversationLink(conversation) {
			return conversation.otherUserId ? `/messages/${conversation.userId}?with=${conversation.otherUserId}` : `/messages/${conversation.userId}`;
		}
		function isActiveConversation(conversation) {
			if (isAdmin.value && conversation.otherUserId) return route.path === `/messages/${conversation.userId}` && String(route.query.with ?? "") === String(conversation.otherUserId);
			return route.params.id === String(conversation.userId);
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p class="eyebrow">Échanges privés</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Messages</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">`);
			if (unref(isAdmin)) _push(`<!--[--> Vue administrateur : toutes les conversations privées du site sont visibles et modérables. <!--]-->`);
			else _push(`<!--[--> Vos conversations privées avec les autres membres. Seuls vous deux voyez ce qui s’écrit ici. <!--]-->`);
			_push(`</p></div><button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "plus",
				size: 15
			}, null, _parent));
			_push(` Nouveau message </button></div><div class="mt-9 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]"><aside class="${ssrRenderClass(unref(hasActive) ? "hidden lg:block" : "block")}"><div class="border border-base-300"><div class="flex items-center justify-between border-b border-base-300 px-4 py-3"><p class="eyebrow">Conversations</p><span class="mono text-[10px] text-base-content/45">${ssrInterpolate(unref(conversations).length)}</span></div><div class="relative border-b border-base-300 px-4 py-2.5">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "search",
				size: 13,
				class: "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
			}, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(search))} type="search" class="field w-full pl-5 text-sm" placeholder="Rechercher une personne ou un message…" aria-label="Rechercher une conversation ou un message"></div><div class="max-h-[58vh] overflow-y-auto">`);
			if (unref(loading)) {
				_push(`<div class="space-y-2 p-3"><!--[-->`);
				ssrRenderList(4, (i) => {
					_push(`<div class="flex animate-pulse items-center gap-3 p-2"><div class="h-8 w-8 shrink-0 bg-base-200"></div><div class="flex-1 space-y-2"><div class="h-3 w-1/2 bg-base-200"></div><div class="h-2.5 w-4/5 bg-base-200"></div></div></div>`);
				});
				_push(`<!--]--></div>`);
			} else if (!unref(conversations).length) {
				_push(`<div class="px-4 py-10 text-center">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(search).trim() ? "search" : "message",
					size: 22,
					class: "mx-auto text-base-content/30"
				}, null, _parent));
				_push(`<p class="mt-3 text-sm font-medium">${ssrInterpolate(unref(search).trim() ? "Aucun résultat" : "Aucune conversation")}</p><p class="mt-1 text-xs leading-relaxed text-base-content/55">${ssrInterpolate(unref(search).trim() ? "Aucune conversation ne correspond à votre recherche." : "Écrivez à un membre pour démarrer un échange privé.")}</p>`);
				if (!unref(search).trim()) {
					_push(`<button type="button" class="btn btn-outline btn-xs mt-4 gap-1.5">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "plus",
						size: 13
					}, null, _parent));
					_push(` Nouveau message </button>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else {
				_push(`<nav aria-label="Liste des conversations" class="divide-y divide-base-300"><!--[-->`);
				ssrRenderList(unref(conversations), (conversation) => {
					_push(ssrRenderNuxtLink(NuxtLink, {
						key: conversation.key ?? conversation.userId,
						to: conversationLink(conversation),
						class: ["flex items-center gap-3 border-l-2 px-4 py-3 transition-colors", isActiveConversation(conversation) ? "border-l-accent bg-base-200/60" : "border-l-transparent hover:bg-base-200/40"]
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(UserAvatar_default, {
									name: conversation.pseudo,
									src: conversation.avatarUrl,
									size: "sm"
								}, null, _parent, _scopeId));
								_push(`<div class="min-w-0 flex-1"${_scopeId}><div class="flex items-center justify-between gap-2"${_scopeId}><span class="truncate text-sm font-medium"${_scopeId}>${ssrInterpolate(conversation.pseudo)}</span><span class="mono shrink-0 text-[10px] text-base-content/40"${_scopeId}>${ssrInterpolate(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(conversation.lastAt))}</span></div><div class="mt-0.5 flex items-center justify-between gap-2"${_scopeId}><p class="truncate text-xs text-base-content/55"${_scopeId}>`);
								if (conversation.lastSenderId === unref(user)?.id) _push(`<span class="text-base-content/40"${_scopeId}>Vous : </span>`);
								else _push(`<!---->`);
								_push(` ${ssrInterpolate(conversation.lastMessage)} `);
								if (unref(isAdmin) && conversation.participants) _push(`<span class="sr-only"${_scopeId}> Conversation entre ${ssrInterpolate(conversation.participants.map((p) => p.pseudo).join(" et "))}</span>`);
								else _push(`<!---->`);
								_push(`</p>`);
								if (conversation.unreadCount > 0) _push(`<span class="mono shrink-0 border border-accent px-1.5 py-0.5 text-[9px] leading-none text-accent"${_scopeId}>${ssrInterpolate(conversation.unreadCount > 99 ? "99+" : conversation.unreadCount)}</span>`);
								else _push(`<!---->`);
								_push(`</div></div>`);
							} else return [createVNode(UserAvatar_default, {
								name: conversation.pseudo,
								src: conversation.avatarUrl,
								size: "sm"
							}, null, 8, ["name", "src"]), createVNode("div", { class: "min-w-0 flex-1" }, [createVNode("div", { class: "flex items-center justify-between gap-2" }, [createVNode("span", { class: "truncate text-sm font-medium" }, toDisplayString(conversation.pseudo), 1), createVNode("span", { class: "mono shrink-0 text-[10px] text-base-content/40" }, toDisplayString(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(conversation.lastAt)), 1)]), createVNode("div", { class: "mt-0.5 flex items-center justify-between gap-2" }, [createVNode("p", { class: "truncate text-xs text-base-content/55" }, [
								conversation.lastSenderId === unref(user)?.id ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-base-content/40"
								}, "Vous : ")) : createCommentVNode("", true),
								createTextVNode(" " + toDisplayString(conversation.lastMessage) + " ", 1),
								unref(isAdmin) && conversation.participants ? (openBlock(), createBlock("span", {
									key: 1,
									class: "sr-only"
								}, " Conversation entre " + toDisplayString(conversation.participants.map((p) => p.pseudo).join(" et ")), 1)) : createCommentVNode("", true)
							]), conversation.unreadCount > 0 ? (openBlock(), createBlock("span", {
								key: 0,
								class: "mono shrink-0 border border-accent px-1.5 py-0.5 text-[9px] leading-none text-accent"
							}, toDisplayString(conversation.unreadCount > 99 ? "99+" : conversation.unreadCount), 1)) : createCommentVNode("", true)])])];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></nav>`);
			}
			_push(`</div></div></aside><section class="${ssrRenderClass(unref(hasActive) ? "block" : "hidden lg:block")}"><div class="border border-base-300">`);
			_push(ssrRenderComponent(page_default, { key: unref(route).fullPath }, null, _parent));
			_push(`</div></section></div>`);
			_push(ssrRenderComponent(AppModal_default, {
				open: unref(newOpen),
				title: "Nouveau message",
				subtitle: "Choisissez un membre pour commencer une conversation privée.",
				"max-width": "max-w-lg",
				onClose: ($event) => newOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<input${ssrRenderAttr("value", unref(newSearch))} type="search" class="field" placeholder="Rechercher un pseudo…" aria-label="Rechercher un membre"${_scopeId}><div class="mt-5 max-h-80 overflow-y-auto"${_scopeId}>`);
						if (unref(searching)) _push(`<div class="flex items-center justify-center gap-2 py-8 text-sm text-base-content/55"${_scopeId}><span class="loading loading-spinner loading-sm"${_scopeId}></span> Chargement des membres… </div>`);
						else if (unref(searchError)) _push(`<div class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"${_scopeId}>${ssrInterpolate(unref(searchError))}</div>`);
						else if (!unref(newUsers).length) _push(`<div class="py-8 text-center"${_scopeId}><p class="text-sm font-medium"${_scopeId}>Aucun membre trouvé</p><p class="mt-1 text-xs text-base-content/55"${_scopeId}>Essayez un autre pseudo.</p></div>`);
						else {
							_push(`<ul class="divide-y divide-base-300 border-y border-base-300"${_scopeId}><!--[-->`);
							ssrRenderList(unref(newUsers), (person) => {
								_push(`<li${_scopeId}><button type="button" class="flex w-full items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-base-200/50"${_scopeId}>`);
								_push(ssrRenderComponent(UserAvatar_default, {
									name: person.pseudo,
									src: person.avatarUrl,
									size: "sm"
								}, null, _parent, _scopeId));
								_push(`<span class="min-w-0 flex-1"${_scopeId}><span class="block truncate text-sm font-medium"${_scopeId}>${ssrInterpolate(person.pseudo)}</span><span class="block truncate text-xs text-base-content/55"${_scopeId}>${ssrInterpolate(person.bio || "Pas encore de biographie.")}</span></span>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "chevron-right",
									size: 15,
									class: "text-base-content/35"
								}, null, _parent, _scopeId));
								_push(`</button></li>`);
							});
							_push(`<!--]--></ul>`);
						}
						_push(`</div>`);
					} else return [withDirectives(createVNode("input", {
						"onUpdate:modelValue": ($event) => isRef(newSearch) ? newSearch.value = $event : null,
						type: "search",
						class: "field",
						placeholder: "Rechercher un pseudo…",
						"aria-label": "Rechercher un membre"
					}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(newSearch)]]), createVNode("div", { class: "mt-5 max-h-80 overflow-y-auto" }, [unref(searching) ? (openBlock(), createBlock("div", {
						key: 0,
						class: "flex items-center justify-center gap-2 py-8 text-sm text-base-content/55"
					}, [createVNode("span", { class: "loading loading-spinner loading-sm" }), createTextVNode(" Chargement des membres… ")])) : unref(searchError) ? (openBlock(), createBlock("div", {
						key: 1,
						class: "border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"
					}, toDisplayString(unref(searchError)), 1)) : !unref(newUsers).length ? (openBlock(), createBlock("div", {
						key: 2,
						class: "py-8 text-center"
					}, [createVNode("p", { class: "text-sm font-medium" }, "Aucun membre trouvé"), createVNode("p", { class: "mt-1 text-xs text-base-content/55" }, "Essayez un autre pseudo.")])) : (openBlock(), createBlock("ul", {
						key: 3,
						class: "divide-y divide-base-300 border-y border-base-300"
					}, [(openBlock(true), createBlock(Fragment, null, renderList(unref(newUsers), (person) => {
						return openBlock(), createBlock("li", { key: person.id }, [createVNode("button", {
							type: "button",
							class: "flex w-full items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-base-200/50",
							onClick: ($event) => startConversation(person)
						}, [
							createVNode(UserAvatar_default, {
								name: person.pseudo,
								src: person.avatarUrl,
								size: "sm"
							}, null, 8, ["name", "src"]),
							createVNode("span", { class: "min-w-0 flex-1" }, [createVNode("span", { class: "block truncate text-sm font-medium" }, toDisplayString(person.pseudo), 1), createVNode("span", { class: "block truncate text-xs text-base-content/55" }, toDisplayString(person.bio || "Pas encore de biographie."), 1)]),
							createVNode(AppIcon_default, {
								name: "chevron-right",
								size: 15,
								class: "text-base-content/35"
							})
						], 8, ["onClick"])]);
					}), 128))]))])];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
		};
	}
});
// app/pages/messages.vue
var _sfc_setup = messages_vue_vue_type_script_setup_true_lang_default.setup;
messages_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/messages.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var messages_default = messages_vue_vue_type_script_setup_true_lang_default;

export { messages_default as default };
//# sourceMappingURL=messages-B7kpSofq.mjs.map
