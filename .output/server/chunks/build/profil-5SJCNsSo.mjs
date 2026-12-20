import { u as useHead, c as useAuth, b as useToast, A as AppIcon_default, s as ssrRenderNuxtLink, N as NuxtLink, e as ssrRenderList } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { U as UserAvatar_default, c as formatDate } from './UserAvatar-Kmy5339Z.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { q as defineComponent, Y as withAsyncContext, E as ref, v as ssrRenderAttrs, u as unref, g as ssrRenderComponent, x as ssrInterpolate, _ as includeBooleanAttr, V as ssrRenderAttr, G as ssrRenderClass, z as withCtx, H as createTextVNode, j as createVNode, a8 as ssrRenderStyle, a5 as toDisplayString, y as computed, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/profil.vue?vue&type=script&setup=true&lang.ts
var profil_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "profil",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Mon profil" });
		const { user} = useAuth();
		useToast();
		const { data: dashboard } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/dashboard", "$cP67Wt8PmZ")), __temp = await __temp, __restore(), __temp);
		const myLessons = computed(() => dashboard.value?.lessons ?? []);
		const { data: avatarData, refresh: refreshAvatarQuota } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/auth/avatar", "$ffLlYmS-oC")), __temp = await __temp, __restore(), __temp);
		const quota = computed(() => avatarData.value?.quota ?? null);
		const avatarFile = ref(null);
		const avatarPreview = ref(null);
		const uploadingAvatar = ref(false);
		const avatarError = ref("");
		const canChangeAvatar = computed(() => user.value?.role === "admin" || (quota.value?.canChange ?? true));
		function formatDateTime(value) {
			return new Date(value).toLocaleString("fr-FR", {
				day: "numeric",
				month: "short",
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		const stats = computed(() => ({
			count: dashboard.value?.stats.lessonsEnrolled ?? 0,
			doneSteps: dashboard.value?.stats.roadmapDone ?? 0,
			avg: dashboard.value?.stats.overallProgress ?? 0
		}));
		const pseudo = ref(user.value?.pseudo ?? "");
		const bio = ref(user.value?.bio ?? "");
		const saving = ref(false);
		const error = ref("");
		const loggingOut = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div><p class="eyebrow">Compte</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Mon profil</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60"> Personnalisez votre présentation et retrouvez un aperçu de votre progression. </p></div>`);
			if (unref(user)) {
				_push(`<div class="mt-10 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14"><aside class="h-fit"><div class="flex items-center gap-4 border-b border-base-300 pb-6">`);
				_push(ssrRenderComponent(UserAvatar_default, {
					name: unref(user).pseudo,
					src: unref(avatarPreview) || unref(user).avatarUrl,
					size: "lg"
				}, null, _parent));
				_push(`<div class="min-w-0"><h2 class="display truncate text-2xl">${ssrInterpolate(unref(user).pseudo)}</h2><p class="mono mt-1 flex items-center gap-1.5 truncate text-[10px] uppercase tracking-[0.1em] text-base-content/45">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "mail",
					size: 12
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(user).email)}</p><p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45"> Membre depuis ${ssrInterpolate(("formatDate" in _ctx ? _ctx.formatDate : unref(formatDate))(unref(user).createdAt))}</p></div></div><div class="mt-5 border-b border-base-300 pb-5"><p class="label-mono">Photo de profil</p><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden">`);
				if (unref(avatarFile)) {
					_push(`<div class="space-y-2"><p class="truncate text-xs text-base-content/60">${ssrInterpolate(unref(avatarFile).name)}</p><div class="flex flex-wrap gap-2"><button type="button" class="btn btn-neutral btn-xs gap-1.5"${includeBooleanAttr(unref(uploadingAvatar)) ? " disabled" : ""}>`);
					if (unref(uploadingAvatar)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
					else _push(ssrRenderComponent(AppIcon_default, {
						name: "check",
						size: 13
					}, null, _parent));
					_push(` Enregistrer la photo </button><button type="button" class="btn btn-ghost btn-xs"${includeBooleanAttr(unref(uploadingAvatar)) ? " disabled" : ""}> Annuler </button></div></div>`);
				} else {
					_push(`<button type="button" class="btn btn-outline btn-xs w-full gap-1.5"${includeBooleanAttr(!unref(canChangeAvatar) || unref(uploadingAvatar)) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "camera",
						size: 13
					}, null, _parent));
					_push(` ${ssrInterpolate(unref(user).avatarUrl ? "Changer la photo" : "Ajouter une photo")}</button>`);
				}
				if (unref(avatarError)) _push(`<p role="alert" class="mt-2 text-xs leading-relaxed text-error">${ssrInterpolate(unref(avatarError))}</p>`);
				else _push(`<!---->`);
				if (unref(quota)) {
					_push(`<div class="mono mt-2.5 space-y-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45">`);
					if (unref(quota).unlimited || unref(user).role === "admin") _push(`<p>Changements illimités (administrateur)</p>`);
					else {
						_push(`<!--[--><p>${ssrInterpolate(unref(quota).remaining)} / ${ssrInterpolate(unref(quota).limit)} changement${ssrInterpolate(unref(quota).limit > 1 ? "s" : "")} restant${ssrInterpolate(unref(quota).remaining > 1 ? "s" : "")} ce mois-ci</p>`);
						if (unref(quota).nextChangeAt) _push(`<p class="normal-case tracking-normal text-warning"> Prochaine modification possible le ${ssrInterpolate(formatDateTime(unref(quota).nextChangeAt))}. </p>`);
						else if (unref(quota).remaining === 0) _push(`<p class="normal-case tracking-normal text-warning"> Limite mensuelle atteinte. Nouveau quota le 1er du mois prochain. </p>`);
						else _push(`<!---->`);
						_push(`<!--]-->`);
					}
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`<p class="mt-2 text-[11px] leading-relaxed text-base-content/45">`);
				if (unref(user).role === "admin") _push(`<!--[-->Administrateur : aucune limite de change.<!--]-->`);
				else _push(`<!--[-->JPG, PNG, WEBP ou GIF · 2 Mo max. 3 changements gratuits par mois, avec 24 h entre deux modifications.<!--]-->`);
				_push(`</p></div>`);
				if (unref(user).bio) _push(`<p class="mt-5 whitespace-pre-line text-sm leading-relaxed text-base-content/70">${ssrInterpolate(unref(user).bio)}</p>`);
				else _push(`<p class="mt-5 text-sm leading-relaxed text-base-content/50"> Ajoutez une courte biographie pour vous présenter aux autres membres. </p>`);
				_push(`<dl class="mt-6 grid grid-cols-3 border border-base-300"><div class="border-r border-base-300 p-3 text-center"><dt class="eyebrow">Leçons</dt><dd class="display mt-1.5 text-2xl">${ssrInterpolate(unref(stats).count)}</dd></div><div class="border-r border-base-300 p-3 text-center"><dt class="eyebrow">Étapes</dt><dd class="display mt-1.5 text-2xl">${ssrInterpolate(unref(stats).doneSteps)}</dd></div><div class="p-3 text-center"><dt class="eyebrow">Global</dt><dd class="display mt-1.5 text-2xl text-primary">${ssrInterpolate(unref(stats).avg)} %</dd></div></dl><button type="button" class="btn btn-ghost btn-sm mt-5 w-full justify-start gap-2 text-error hover:bg-error/10"${includeBooleanAttr(unref(loggingOut)) ? " disabled" : ""}>`);
				if (unref(loggingOut)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "logout",
					size: 15
				}, null, _parent));
				_push(` Se déconnecter </button></aside><div class="space-y-10"><section><div class="border-b border-base-300 pb-3"><h2 class="display text-2xl">Informations personnelles</h2><p class="mt-1 text-sm text-base-content/55">Ces informations sont visibles par les autres membres.</p></div><form class="mt-6 space-y-6" novalidate>`);
				if (unref(error)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(error))}</div>`);
				else _push(`<!---->`);
				_push(`<div class="grid gap-6 sm:grid-cols-2"><div><label for="profile-pseudo" class="label-mono">Pseudo</label><input id="profile-pseudo"${ssrRenderAttr("value", unref(pseudo))} type="text" maxlength="24" autocomplete="username" class="field mt-2"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}></div><div><div class="flex items-center justify-between gap-2"><label for="profile-email" class="label-mono">Adresse e-mail</label><span class="${ssrRenderClass([unref(user).emailVerified ? "text-success" : "text-warning", "mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em]"])}">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(user).emailVerified ? "check" : "mail",
					size: 11
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(user).emailVerified ? "Vérifiée" : "Non vérifiée")}</span></div><input id="profile-email"${ssrRenderAttr("value", unref(user).email)} type="email" class="field mt-2" disabled>`);
				if (unref(user).emailVerified || unref(user).role === "admin") {
					_push(`<p class="mt-1.5 text-xs text-base-content/45"> Pour modifier votre adresse e-mail, rendez-vous dans les `);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/parametres#email",
						class: "font-medium text-base-content underline decoration-base-content/30 underline-offset-2 hover:decoration-base-content"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(` paramètres du compte `);
							else return [createTextVNode(" paramètres du compte ")];
						}),
						_: 1
					}, _parent));
					_push(`. </p>`);
				} else {
					_push(`<div class="mt-2 space-y-2"><p class="text-xs leading-relaxed text-warning"> Confirmez votre adresse e-mail pour pouvoir envoyer des messages et modifier votre adresse. </p>`);
					_push(ssrRenderComponent(ResendVerificationButton_default, { label: "Renvoyer l’e-mail de vérification" }, null, _parent));
					_push(`</div>`);
				}
				_push(`</div></div><div><label for="profile-bio" class="label-mono">Biographie <span class="normal-case tracking-normal text-base-content/40">(optionnel)</span></label><textarea id="profile-bio" rows="4" maxlength="300" class="textarea mt-2 w-full border-base-300" placeholder="Ce que vous étudiez, ce que vous aimez apprendre, comment vous pouvez aider…"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}>${ssrInterpolate(unref(bio))}</textarea><p class="${ssrRenderClass([unref(bio).length > 280 ? "text-warning" : "text-base-content/45", "mt-1.5 text-right text-xs"])}">${ssrInterpolate(unref(bio).length)} / 300 </p></div><div class="flex justify-end border-t border-base-300 pt-5"><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}>`);
				if (unref(saving)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "check",
					size: 15
				}, null, _parent));
				_push(` Enregistrer les modifications </button></div></form></section><section><div class="flex flex-wrap items-end justify-between gap-3 border-b border-base-300 pb-3"><div><h2 class="display text-2xl">Mes leçons</h2><p class="mt-1 text-sm text-base-content/55">Vos parcours en cours et votre progression.</p></div>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/lecons",
					class: "mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(` Gérer mes leçons `);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 13
							}, null, _parent, _scopeId));
						} else return [createTextVNode(" Gérer mes leçons "), createVNode(AppIcon_default, {
							name: "arrow-right",
							size: 13
						})];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
				if (unref(myLessons).length) {
					_push(`<div class="divide-y divide-base-300"><!--[-->`);
					ssrRenderList(unref(myLessons), (lesson) => {
						_push(ssrRenderNuxtLink(NuxtLink, {
							key: lesson.id,
							to: `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`,
							class: "block py-4 transition-colors hover:text-primary"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="flex items-center justify-between gap-4"${_scopeId}><div class="min-w-0"${_scopeId}><p class="truncate font-medium"${_scopeId}>${ssrInterpolate(lesson.title)}</p><p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45"${_scopeId}>${ssrInterpolate(lesson.domain)} · ${ssrInterpolate(lesson.chapterDone)} / ${ssrInterpolate(lesson.chapterCount)} chapitres · ${ssrInterpolate(lesson.roadmapDone)} / ${ssrInterpolate(lesson.roadmapCount)} étapes </p></div><span class="mono shrink-0 text-xs text-base-content/60"${_scopeId}>${ssrInterpolate(lesson.progress)} %</span></div><div class="mt-2.5 h-1 w-full bg-base-300"${_scopeId}><div class="h-full bg-primary transition-all" style="${ssrRenderStyle({ width: `${lesson.progress}%` })}"${_scopeId}></div></div>`);
								else return [createVNode("div", { class: "flex items-center justify-between gap-4" }, [createVNode("div", { class: "min-w-0" }, [createVNode("p", { class: "truncate font-medium" }, toDisplayString(lesson.title), 1), createVNode("p", { class: "mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45" }, toDisplayString(lesson.domain) + " · " + toDisplayString(lesson.chapterDone) + " / " + toDisplayString(lesson.chapterCount) + " chapitres · " + toDisplayString(lesson.roadmapDone) + " / " + toDisplayString(lesson.roadmapCount) + " étapes ", 1)]), createVNode("span", { class: "mono shrink-0 text-xs text-base-content/60" }, toDisplayString(lesson.progress) + " %", 1)]), createVNode("div", { class: "mt-2.5 h-1 w-full bg-base-300" }, [createVNode("div", {
									class: "h-full bg-primary transition-all",
									style: { width: `${lesson.progress}%` }
								}, null, 4)])];
							}),
							_: 2
						}, _parent));
					});
					_push(`<!--]--></div>`);
				} else {
					_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-10 text-center"><p class="display text-2xl">Aucune leçon suivie pour le moment</p><p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-base-content/60"> Choisissez une leçon dans le catalogue pour commencer à suivre votre progression. </p>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/lecons",
						class: "btn btn-neutral btn-sm mt-5 gap-2"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(AppIcon_default, {
									name: "plus",
									size: 14
								}, null, _parent, _scopeId));
								_push(` Choisir une leçon `);
							} else return [createVNode(AppIcon_default, {
								name: "plus",
								size: 14
							}), createTextVNode(" Choisir une leçon ")];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
				}
				_push(`</section></div></div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/profil.vue
var _sfc_setup = profil_vue_vue_type_script_setup_true_lang_default.setup;
profil_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/profil.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var profil_default = profil_vue_vue_type_script_setup_true_lang_default;

export { profil_default as default };
//# sourceMappingURL=profil-5SJCNsSo.mjs.map
