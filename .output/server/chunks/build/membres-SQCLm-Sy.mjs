import { u as useHead, e as ssrRenderList, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { U as UserAvatar_default, f as formatShortDate } from './UserAvatar-Kmy5339Z.mjs';
import { q as defineComponent, Y as withAsyncContext, v as ssrRenderAttrs, x as ssrInterpolate, u as unref, V as ssrRenderAttr, g as ssrRenderComponent, z as withCtx, j as createVNode, H as createTextVNode, y as computed, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/membres.vue?vue&type=script&setup=true&lang.ts
var membres_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "membres",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Membres" });
		const { data } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/users", "$KRAsEo2p6M")), __temp = await __temp, __restore(), __temp);
		const users = computed(() => data.value?.users ?? []);
		const search = ref("");
		const filtered = computed(() => {
			const query = search.value.trim().toLowerCase();
			if (!query) return users.value;
			return users.value.filter((person) => person.pseudo.toLowerCase().includes(query) || person.bio.toLowerCase().includes(query) || (person.studies ?? []).some((title) => title.toLowerCase().includes(query)));
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><div><p class="eyebrow">La communauté · ${ssrInterpolate(unref(users).length)} membre${ssrInterpolate(unref(users).length > 1 ? "s" : "")}</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Membres</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60"> Découvrez les autres membres, ce qu’ils apprennent, et écrivez-leur pour réviser ensemble. </p></div><div class="w-full sm:w-64"><input${ssrRenderAttr("value", unref(search))} type="search" class="field text-sm" placeholder="Pseudo, bio ou étude…" aria-label="Rechercher un membre"></div></div><p class="mono mt-8 text-[10px] uppercase tracking-[0.13em] text-base-content/45">${ssrInterpolate(unref(filtered).length)} membre${ssrInterpolate(unref(filtered).length > 1 ? "s" : "")} ${ssrInterpolate(unref(search).trim() ? "trouvé" + (unref(filtered).length > 1 ? "s" : "") : "au total")}</p>`);
			if (unref(filtered).length) {
				_push(`<div class="mt-4 grid border-l border-t border-base-300 sm:grid-cols-2 xl:grid-cols-3"><!--[-->`);
				ssrRenderList(unref(filtered), (person) => {
					_push(`<article class="flex flex-col border-b border-r border-base-300 p-5"><div class="flex items-start gap-3">`);
					_push(ssrRenderComponent(UserAvatar_default, {
						name: person.pseudo,
						size: "md"
					}, null, _parent));
					_push(`<div class="min-w-0 flex-1"><h2 class="truncate text-base font-semibold">${ssrInterpolate(person.pseudo)}</h2><p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45"> Membre depuis ${ssrInterpolate(("formatShortDate" in _ctx ? _ctx.formatShortDate : unref(formatShortDate))(person.createdAt))}</p></div></div><p class="mt-4 line-clamp-3 min-h-[3.75rem] whitespace-pre-line text-sm leading-relaxed text-base-content/65">${ssrInterpolate(person.bio || "Pas encore de biographie.")}</p>`);
					if (person.studies && person.studies.length) {
						_push(`<div class="mt-4 flex flex-wrap gap-1.5"><!--[-->`);
						ssrRenderList(person.studies.slice(0, 3), (title) => {
							_push(`<span class="max-w-full truncate border border-base-300 px-2 py-0.5 text-[11px] text-base-content/60">${ssrInterpolate(title)}</span>`);
						});
						_push(`<!--]-->`);
						if ((person.studyCount ?? 0) > 3) _push(`<span class="px-1 py-0.5 text-[11px] text-base-content/45"> +${ssrInterpolate((person.studyCount ?? 0) - 3)}</span>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else _push(`<p class="mono mt-4 text-[10px] uppercase tracking-[0.1em] text-base-content/40">Aucune leçon suivie pour l’instant</p>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: `/messages/${person.id}`,
						class: "btn btn-outline btn-sm mt-5 w-full gap-2"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(AppIcon_default, {
									name: "message",
									size: 14
								}, null, _parent, _scopeId));
								_push(` Envoyer un message `);
							} else return [createVNode(AppIcon_default, {
								name: "message",
								size: 14
							}), createTextVNode(" Envoyer un message ")];
						}),
						_: 2
					}, _parent));
					_push(`</article>`);
				});
				_push(`<!--]--></div>`);
			} else {
				_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-14 text-center"><p class="display text-2xl">${ssrInterpolate(unref(users).length ? "Aucun membre ne correspond à votre recherche" : "Aucun autre membre pour le moment")}</p><p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">${ssrInterpolate(unref(users).length ? "Essayez avec un autre pseudo ou un mot de la bio." : "Invitez vos camarades à rejoindre Roddotxgram pour réviser ensemble.")}</p>`);
				if (unref(users).length) _push(`<button type="button" class="btn btn-outline btn-sm mt-5"> Effacer la recherche </button>`);
				else _push(`<!---->`);
				_push(`</div>`);
			}
			_push(`</div>`);
		};
	}
});
// app/pages/membres.vue
var _sfc_setup = membres_vue_vue_type_script_setup_true_lang_default.setup;
membres_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/membres.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var membres_default = membres_vue_vue_type_script_setup_true_lang_default;

export { membres_default as default };
//# sourceMappingURL=membres-SQCLm-Sy.mjs.map
