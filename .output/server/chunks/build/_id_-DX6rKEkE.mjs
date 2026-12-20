import { u as useHead, a as useRoute, b as useToast, c as useAuth, d as createError, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink, e as ssrRenderList, $ as $fetch$1, n as navigateTo } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { c as categoryTone } from './constants-CGqegGtT.mjs';
import { U as UserAvatar_default, f as formatShortDate, i as isNewDay, d as dayLabel, a as formatRelative } from './UserAvatar-Kmy5339Z.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { C as ConfirmDialog_default } from './ConfirmDialog-B6jQeizE.mjs';
import { q as defineComponent, Y as withAsyncContext, y as computed, Z as watch, v as ssrRenderAttrs, w as mergeProps, z as withCtx, g as ssrRenderComponent, j as createVNode, H as createTextVNode, G as ssrRenderClass, u as unref, x as ssrInterpolate, V as ssrRenderAttr, _ as includeBooleanAttr, $ as ssrRenderDynamicModel, S as nextTick, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/communaute/[id].vue?vue&type=script&setup=true&lang.ts
var _id__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[id]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Discussion" });
		const route = useRoute();
		const toast = useToast();
		const { user, isAdmin } = useAuth();
		const sectionId = computed(() => String(route.params.id));
		const { data, error } = ([__temp, __restore] = withAsyncContext(() => useFetch(() => `/api/community/sections/${route.params.id}`, "$PlqdsydIR1")), __temp = await __temp, __restore(), __temp);
		if (error.value || !data.value) throw createError({
			statusCode: 404,
			statusMessage: "Section introuvable",
			fatal: true
		});
		const section = computed(() => data.value.section);
		const messages = computed(() => data.value.messages);
		useHead({ title: computed(() => section.value.name) });
		const feedEl = ref(null);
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
		const newMessage = ref("");
		const isHelp = ref(false);
		const sending = ref(false);
		const deleteSectionOpen = ref(false);
		const deletingSection = ref(false);
		async function confirmDeleteSection() {
			if (deletingSection.value) return;
			deletingSection.value = true;
			try {
				await $fetch$1(`/api/community/sections/${sectionId.value}`, { method: "DELETE" });
				deleteSectionOpen.value = false;
				toast.success("Section supprimée.");
				await navigateTo("/communaute");
			} catch (e) {
				toast.error(apiErrorText(e, "Suppression impossible."));
			} finally {
				deletingSection.value = false;
			}
		}
		const messageToDelete = ref(null);
		const deletingMessage = ref(false);
		async function confirmDeleteMessage() {
			const target = messageToDelete.value;
			if (!target || deletingMessage.value) return;
			deletingMessage.value = true;
			try {
				await $fetch$1(`/api/community/messages/${target.id}`, { method: "DELETE" });
				if (data.value) data.value.messages = data.value.messages.filter((message) => message.id !== target.id);
				messageToDelete.value = null;
				toast.success("Message supprimé.");
			} catch (e) {
				toast.error(apiErrorText(e, "Suppression impossible."));
			} finally {
				deletingMessage.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-4xl" }, _attrs))}>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/communaute",
				class: "mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-base-content/45 transition-colors hover:text-base-content"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-left",
							size: 13
						}, null, _parent, _scopeId));
						_push(` Toutes les sections `);
					} else return [createVNode(AppIcon_default, {
						name: "arrow-left",
						size: 13
					}), createTextVNode(" Toutes les sections ")];
				}),
				_: 1
			}, _parent));
			_push(`<header class="mt-5 border-b border-base-300 pb-7"><div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div class="min-w-0"><div class="flex flex-wrap items-center gap-2"><span class="${ssrRenderClass([("categoryTone" in _ctx ? _ctx.categoryTone : unref(categoryTone))(unref(section).category), "badge badge-sm border-0 text-[10px] font-semibold uppercase tracking-wider"])}">${ssrInterpolate(unref(section).category)}</span>`);
			if (unref(section).createdBy === null) {
				_push(`<span class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "shield",
					size: 11
				}, null, _parent));
				_push(` Officiel </span>`);
			} else if (unref(section).isOwner) _push(`<span class="mono text-[10px] uppercase tracking-[0.1em] text-primary">Votre section</span>`);
			else _push(`<!---->`);
			_push(`</div><h1 class="display mt-3 text-3xl leading-tight sm:text-4xl">${ssrInterpolate(unref(section).name)}</h1>`);
			if (unref(section).description) _push(`<p class="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-base-content/65">${ssrInterpolate(unref(section).description)}</p>`);
			else _push(`<!---->`);
			_push(`<div class="mono mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] uppercase tracking-[0.1em] text-base-content/45"><span class="inline-flex items-center gap-1.5">`);
			_push(ssrRenderComponent(UserAvatar_default, {
				name: unref(section).creatorPseudo || "Équipe Roddotxgram",
				src: unref(section).creatorAvatarUrl,
				size: "xs"
			}, null, _parent));
			_push(` ${ssrInterpolate(unref(section).creatorPseudo || "Équipe Roddotxgram")}</span><span>${ssrInterpolate(("formatShortDate" in _ctx ? _ctx.formatShortDate : unref(formatShortDate))(unref(section).createdAt))}</span><span>${ssrInterpolate(unref(messages).length)} message${ssrInterpolate(unref(messages).length > 1 ? "s" : "")}</span></div></div>`);
			if (unref(section).isOwner || unref(section).canModerate) {
				_push(`<button type="button" class="btn btn-ghost btn-sm shrink-0 gap-2 self-start text-error hover:bg-error/10">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "trash",
					size: 14
				}, null, _parent));
				_push(` Supprimer </button>`);
			} else _push(`<!---->`);
			_push(`</div></header><div class="mt-7 border border-base-300"><div class="flex h-[52vh] min-h-[340px] flex-col gap-5 overflow-y-auto p-4 sm:p-6">`);
			if (!unref(messages).length) {
				_push(`<div class="flex flex-1 flex-col items-center justify-center gap-2 text-center"><span class="grid h-12 w-12 place-items-center border border-base-300 text-primary">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "message",
					size: 20
				}, null, _parent));
				_push(`</span><p class="display mt-2 text-2xl">Aucun message pour l’instant</p><p class="max-w-xs text-xs leading-relaxed text-base-content/55"> Lancez la discussion : posez une question ou partagez une astuce. </p></div>`);
			} else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList(unref(messages), (message, index) => {
				_push(`<!--[-->`);
				if (("isNewDay" in _ctx ? _ctx.isNewDay : unref(isNewDay))(message.createdAt, unref(messages)[index - 1]?.createdAt)) _push(`<div class="mono flex items-center gap-3 text-[10px] uppercase tracking-[0.12em] text-base-content/40"><span class="h-px flex-1 bg-base-300"></span> ${ssrInterpolate(("dayLabel" in _ctx ? _ctx.dayLabel : unref(dayLabel))(message.createdAt))} <span class="h-px flex-1 bg-base-300"></span></div>`);
				else _push(`<!---->`);
				_push(`<div class="${ssrRenderClass([message.userId === unref(user)?.id ? "items-end" : "items-start", "flex flex-col"])}"><div class="${ssrRenderClass([message.userId === unref(user)?.id ? "flex-row-reverse" : "", "flex max-w-[90%] items-start gap-2.5"])}">`);
				_push(ssrRenderComponent(UserAvatar_default, {
					name: message.pseudo,
					src: message.avatarUrl,
					size: "sm",
					class: "mt-0.5"
				}, null, _parent));
				_push(`<div class="${ssrRenderClass([message.userId === unref(user)?.id ? "text-right" : "", "min-w-0"])}"><div class="${ssrRenderClass([message.userId === unref(user)?.id ? "justify-end" : "", "mono mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45"])}"><span class="font-semibold text-base-content/70">${ssrInterpolate(message.pseudo)}</span><time${ssrRenderAttr("datetime", message.createdAt)}>${ssrInterpolate(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(message.createdAt))}</time>`);
				if (message.isHelp) {
					_push(`<span class="inline-flex items-center gap-1 border border-warning/60 px-1.5 py-0.5 text-[9px] text-warning">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "help",
						size: 10
					}, null, _parent));
					_push(` Aide </span>`);
				} else _push(`<!---->`);
				if (message.canDelete) {
					_push(`<button type="button" class="p-0.5 text-base-content/40 transition-colors hover:text-error" aria-label="Supprimer ce message">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "trash",
						size: 12
					}, null, _parent));
					_push(`</button>`);
				} else _push(`<!---->`);
				_push(`</div><div class="${ssrRenderClass([message.userId === unref(user)?.id ? "bg-neutral text-neutral-content" : "border border-base-300 bg-base-200/40 text-base-content", "whitespace-pre-wrap break-words px-3.5 py-2.5 text-left text-sm leading-relaxed"])}">${ssrInterpolate(message.content)}</div></div></div></div><!--]-->`);
			});
			_push(`<!--]--></div>`);
			if (unref(user) && !unref(user).emailVerified && !unref(isAdmin)) {
				_push(`<div class="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 bg-warning/5 p-4"><p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "mail",
					size: 16,
					class: "mt-0.5 shrink-0 text-warning"
				}, null, _parent));
				_push(`<span>Vérifiez votre adresse e-mail pour pouvoir envoyer un message dans cette discussion.</span></p>`);
				_push(ssrRenderComponent(ResendVerificationButton_default, null, null, _parent));
				_push(`</div>`);
			} else {
				_push(`<form class="border-t border-base-300 bg-base-100 p-3 sm:p-4"><textarea rows="2" maxlength="1000" class="textarea w-full resize-none border-base-300" placeholder="Écrire un message public… (Entrée pour envoyer, Maj+Entrée pour une nouvelle ligne)" aria-label="Votre message public"${includeBooleanAttr(unref(sending)) ? " disabled" : ""}>${ssrInterpolate(unref(newMessage))}</textarea><div class="mt-2.5 flex flex-wrap items-center justify-between gap-2"><label class="flex cursor-pointer items-center gap-2 text-sm text-base-content/70"><input${ssrRenderDynamicModel("checkbox", unref(isHelp), void 0)} type="checkbox" class="checkbox checkbox-primary checkbox-sm"${includeBooleanAttr(unref(sending)) ? " disabled" : ""}><span class="inline-flex items-center gap-1.5">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "life-buoy",
					size: 14
				}, null, _parent));
				_push(` Demande d’aide </span></label><div class="flex items-center gap-3">`);
				if (unref(newMessage).length > 800) _push(`<span class="text-xs text-base-content/45">${ssrInterpolate(unref(newMessage).length)} / 1000</span>`);
				else _push(`<!---->`);
				_push(`<button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(sending) || !unref(newMessage).trim()) ? " disabled" : ""}>`);
				if (unref(sending)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "send",
					size: 14
				}, null, _parent));
				_push(` Envoyer </button></div></div></form>`);
			}
			_push(`</div><p class="mono mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-base-content/40">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "globe",
				size: 12
			}, null, _parent));
			_push(` Messages publics, visibles par tous les membres </p>`);
			_push(ssrRenderComponent(ConfirmDialog_default, {
				open: unref(deleteSectionOpen),
				title: "Supprimer cette section ?",
				message: `« ${unref(section).name} » et tous ses messages seront définitivement supprimés.`,
				"confirm-label": "Supprimer la section",
				loading: unref(deletingSection),
				onClose: ($event) => deleteSectionOpen.value = false,
				onConfirm: confirmDeleteSection
			}, null, _parent));
			_push(ssrRenderComponent(ConfirmDialog_default, {
				open: unref(messageToDelete) !== null,
				title: "Supprimer ce message ?",
				message: "Ce message sera retiré définitivement de la discussion.",
				"confirm-label": "Supprimer",
				loading: unref(deletingMessage),
				onClose: ($event) => messageToDelete.value = null,
				onConfirm: confirmDeleteMessage
			}, null, _parent));
			_push(`</div>`);
		};
	}
});
// app/pages/communaute/[id].vue
var _sfc_setup = _id__vue_vue_type_script_setup_true_lang_default.setup;
_id__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/communaute/[id].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _id__default = _id__vue_vue_type_script_setup_true_lang_default;

export { _id__default as default };
//# sourceMappingURL=_id_-DX6rKEkE.mjs.map
