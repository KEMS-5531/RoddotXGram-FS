import { x as appDiagnostics, _ as _plugin_vue_export_helper_default, a as useRoute, c as useAuth, b as useToast, w as AppLogo_default, e as ssrRenderList, s as ssrRenderNuxtLink, N as NuxtLink, A as AppIcon_default } from '../virtual/entry.mjs';
import { u as useUnread } from './useUnread-Be5WXzmx.mjs';
import { T as ThemeSwitcher_default } from './ThemeSwitcher-ClGorqy2.mjs';
import { U as UserAvatar_default } from './UserAvatar-Kmy5339Z.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { q as defineComponent, Z as watch, u as unref, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, z as withCtx, G as ssrRenderClass, x as ssrInterpolate, a6 as openBlock, a7 as createBlock, O as createCommentVNode, j as createVNode, a5 as toDisplayString, V as ssrRenderAttr, H as createTextVNode, a4 as ssrRenderSlot, E as ref, y as computed, W as useSSRContext } from '../_/vue.mjs';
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

// node_modules/.pnpm/nuxt@4.7.1_@babel+plugin-syntax-jsx@7.29.17_@babel+core@7.29.20_supports-color@10.2.2___f790464c6e5b1c9c5bee859ec777715c/node_modules/nuxt/dist/app/compat/interval.js
var setInterval = ((() => {
	appDiagnostics.NUXT_E1004();
}));

// app/components/EmailVerificationBanner.vue?vue&type=script&setup=true&lang.ts
var EmailVerificationBanner_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "EmailVerificationBanner",
	__ssrInlineRender: true,
	setup(__props) {
		const { user } = useAuth();
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(user) && !unref(user).emailVerified && unref(user).role !== "admin") {
				_push(`<div${ssrRenderAttrs(mergeProps({
					role: "status",
					class: "flex flex-wrap items-center justify-between gap-3 border-b border-warning/40 bg-warning/10 px-5 py-3 lg:px-12"
				}, _attrs))}><p class="flex min-w-0 items-start gap-2 text-sm leading-relaxed text-base-content/80">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "mail",
					size: 16,
					class: "mt-0.5 shrink-0 text-warning"
				}, null, _parent));
				_push(`<span> Votre adresse e-mail n’est pas encore vérifiée. Confirmez-la pour pouvoir créer des discussions et envoyer des messages dans la communauté et en privé. </span></p>`);
				_push(ssrRenderComponent(ResendVerificationButton_default, null, null, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
		};
	}
});
// app/components/EmailVerificationBanner.vue
var _sfc_setup$3 = EmailVerificationBanner_vue_vue_type_script_setup_true_lang_default.setup;
EmailVerificationBanner_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/EmailVerificationBanner.vue");
	return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
var EmailVerificationBanner_default = Object.assign(EmailVerificationBanner_vue_vue_type_script_setup_true_lang_default, { __name: "EmailVerificationBanner" });
// app/components/AppNavbar.vue?vue&type=script&setup=true&lang.ts
var AppNavbar_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AppNavbar",
	__ssrInlineRender: true,
	setup(__props) {
		const { user} = useAuth();
		useToast();
		const mobileOpen = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<header${ssrRenderAttrs(mergeProps({ class: "sticky top-0 z-40 border-b border-t-2 border-b-base-300 border-t-primary bg-base-100/95 backdrop-blur-sm" }, _attrs))}><div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">`);
			_push(ssrRenderComponent(AppLogo_default, null, null, _parent));
			_push(`<nav class="hidden items-center gap-7 md:flex" aria-label="Navigation publique"><a href="/#methode" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">La méthode</a><a href="/#lecons" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">Les leçons</a><a href="/#communaute" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">Communauté</a></nav><div class="flex shrink-0 items-center gap-2 sm:gap-3">`);
			_push(ssrRenderComponent(ThemeSwitcher_default, null, null, _parent));
			if (unref(user)) {
				_push(`<!--[-->`);
				if (unref(user).role === "admin") _push(ssrRenderNuxtLink(NuxtLink, {
					to: "/admin",
					class: "mono hidden px-2 text-[11px] uppercase tracking-[0.13em] text-primary transition-colors hover:text-base-content lg:inline"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Studio `);
						else return [createTextVNode(" Studio ")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/tableau-de-bord",
					class: "btn btn-neutral btn-sm hidden sm:inline-flex"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Mon carnet`);
						else return [createTextVNode("Mon carnet")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/profil",
					class: "hidden sm:inline-flex",
					"aria-label": "Mon profil"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(ssrRenderComponent(UserAvatar_default, {
							name: unref(user).pseudo,
							src: unref(user).avatarUrl,
							size: "sm"
						}, null, _parent, _scopeId));
						else return [createVNode(UserAvatar_default, {
							name: unref(user).pseudo,
							src: unref(user).avatarUrl,
							size: "sm"
						}, null, 8, ["name", "src"])];
					}),
					_: 1
				}, _parent));
				_push(`<button type="button" class="p-1.5 md:hidden"${ssrRenderAttr("aria-label", unref(mobileOpen) ? "Fermer le menu" : "Ouvrir le menu")}${ssrRenderAttr("aria-expanded", unref(mobileOpen))}>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(mobileOpen) ? "x" : "menu",
					size: 20
				}, null, _parent));
				_push(`</button><!--]-->`);
			} else {
				_push(`<!--[-->`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/login",
					class: "mono hidden px-2 text-[11px] uppercase tracking-[0.13em] text-base-content/70 transition-colors hover:text-primary sm:inline"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Se connecter `);
						else return [createTextVNode(" Se connecter ")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/register",
					class: "btn btn-neutral btn-sm hidden sm:inline-flex"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Commencer`);
						else return [createTextVNode("Commencer")];
					}),
					_: 1
				}, _parent));
				_push(`<button type="button" class="p-1.5 md:hidden"${ssrRenderAttr("aria-label", unref(mobileOpen) ? "Fermer le menu" : "Ouvrir le menu")}${ssrRenderAttr("aria-expanded", unref(mobileOpen))}>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(mobileOpen) ? "x" : "menu",
					size: 20
				}, null, _parent));
				_push(`</button><!--]-->`);
			}
			_push(`</div></div>`);
			if (unref(mobileOpen)) {
				_push(`<div class="border-t border-base-300 bg-base-100 px-5 py-4 md:hidden"><nav class="flex flex-col gap-1" aria-label="Navigation mobile"><a href="/#methode" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75">La méthode</a><a href="/#lecons" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75">Les leçons</a><a href="/#communaute" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75">Communauté</a><div class="my-2 h-px bg-base-300"></div>`);
				if (unref(user)) {
					_push(`<!--[-->`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/tableau-de-bord",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Tableau de bord`);
							else return [createTextVNode("Tableau de bord")];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/lecons",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Leçons`);
							else return [createTextVNode("Leçons")];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/communaute",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Communauté`);
							else return [createTextVNode("Communauté")];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/messages",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Messages`);
							else return [createTextVNode("Messages")];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/profil",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Mon profil (${ssrInterpolate(unref(user).pseudo)})`);
							else return [createTextVNode("Mon profil (" + toDisplayString(unref(user).pseudo) + ")", 1)];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/parametres",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Paramètres`);
							else return [createTextVNode("Paramètres")];
						}),
						_: 1
					}, _parent));
					if (unref(user).role === "admin") _push(ssrRenderNuxtLink(NuxtLink, {
						to: "/admin",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-primary",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Studio admin`);
							else return [createTextVNode("Studio admin")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`<button type="button" class="mono mt-2 inline-flex items-center gap-2 py-2 text-left text-[11px] uppercase tracking-[0.13em] text-base-content/60 hover:text-error">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "logout",
						size: 14
					}, null, _parent));
					_push(` Se déconnecter </button><!--]-->`);
				} else {
					_push(`<!--[-->`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/login",
						class: "mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Se connecter`);
							else return [createTextVNode("Se connecter")];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/register",
						class: "btn btn-neutral btn-sm mt-2",
						onClick: ($event) => mobileOpen.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Commencer`);
							else return [createTextVNode("Commencer")];
						}),
						_: 1
					}, _parent));
					_push(`<!--]-->`);
				}
				_push(`</nav></div>`);
			} else _push(`<!---->`);
			_push(`</header>`);
		};
	}
});
// app/components/AppNavbar.vue
var _sfc_setup$2 = AppNavbar_vue_vue_type_script_setup_true_lang_default.setup;
AppNavbar_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppNavbar.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var AppNavbar_default = Object.assign(AppNavbar_vue_vue_type_script_setup_true_lang_default, { __name: "AppNavbar" });
// app/components/AppFooter.vue?vue&type=script&setup=true&lang.ts
var AppFooter_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AppFooter",
	__ssrInlineRender: true,
	setup(__props) {
		const { user } = useAuth();
		const year = (/* @__PURE__ */ new Date()).getFullYear();
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<footer${ssrRenderAttrs(mergeProps({ class: "border-t-2 border-base-content/80" }, _attrs))}><div class="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] md:justify-between"><div class="max-w-sm">`);
			_push(ssrRenderComponent(AppLogo_default, null, null, _parent));
			_push(`<p class="mt-4 text-sm leading-relaxed text-base-content/60"> Un carnet d’études généraliste : des leçons structurées, une feuille de route pour progresser, une place particulière pour l’informatique et des gens avec qui réviser. </p><p class="stamp mt-5 -rotate-2">Imprimé à la main · révisé ensemble</p></div><div class="flex flex-wrap gap-12 text-sm"><div><p class="eyebrow">Explorer</p><ul class="mt-3 space-y-2 text-base-content/65">`);
			if (unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/tableau-de-bord",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Tableau de bord`);
						else return [createTextVNode("Tableau de bord")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/lecons",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Leçons`);
						else return [createTextVNode("Leçons")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/communaute",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Communauté`);
						else return [createTextVNode("Communauté")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/messages",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Messages privés`);
						else return [createTextVNode("Messages privés")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/membres",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Membres`);
						else return [createTextVNode("Membres")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (!unref(user)) _push(`<li><a href="/#methode" class="hover:text-primary">La méthode</a></li>`);
			else _push(`<!---->`);
			if (!unref(user)) _push(`<li><a href="/#lecons" class="hover:text-primary">Les leçons</a></li>`);
			else _push(`<!---->`);
			if (!unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/register",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Créer un compte`);
						else return [createTextVNode("Créer un compte")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			if (!unref(user)) {
				_push(`<li>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/login",
					class: "hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Se connecter`);
						else return [createTextVNode("Se connecter")];
					}),
					_: 1
				}, _parent));
				_push(`</li>`);
			} else _push(`<!---->`);
			_push(`</ul></div><div><p class="eyebrow">Colophon</p><ul class="mt-3 space-y-2 text-base-content/55"><li>Fraunces, Public Sans, JetBrains Mono</li><li>Encre, papier et quatre palettes</li><li>Nuxt · DaisyUI · Supabase</li></ul></div></div></div><div class="overflow-hidden border-t border-base-300" aria-hidden="true"><p class="display mx-auto max-w-6xl select-none px-5 text-[22vw] leading-[0.78] tracking-[-0.04em] text-base-content/[0.05] sm:px-8 lg:text-[10.5rem]"> Roddotxgram </p></div><div class="border-t border-base-300"><div class="mono mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 text-[10px] uppercase tracking-[0.13em] text-base-content/45 sm:flex-row sm:justify-between sm:px-8"><p>© ${ssrInterpolate(unref(year))} Roddotxgram</p><p>Apprendre ensemble, à son rythme.</p></div></div></footer>`);
		};
	}
});
// app/components/AppFooter.vue
var _sfc_setup$1 = AppFooter_vue_vue_type_script_setup_true_lang_default.setup;
AppFooter_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppFooter.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var AppFooter_default = Object.assign(AppFooter_vue_vue_type_script_setup_true_lang_default, { __name: "AppFooter" });
// app/layouts/default.vue?vue&type=script&setup=true&lang.ts
var default_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "default",
	__ssrInlineRender: true,
	setup(__props) {
		const route = useRoute();
		const { user} = useAuth();
		const { count: unreadCount, refresh: refreshUnread } = useUnread();
		useToast();
		const mobileOpen = ref(false);
		let unreadTimer = null;
		const baseAppLinks = [
			{
				to: "/tableau-de-bord",
				label: "Tableau de bord",
				icon: "dashboard",
				num: "01",
				badge: false
			},
			{
				to: "/lecons",
				label: "Leçons",
				icon: "book-open",
				num: "02",
				badge: false
			},
			{
				to: "/communaute",
				label: "Communauté",
				icon: "users",
				num: "03",
				badge: false
			},
			{
				to: "/messages",
				label: "Messages",
				icon: "message",
				num: "04",
				badge: true
			},
			{
				to: "/membres",
				label: "Membres",
				icon: "search",
				num: "05",
				badge: false
			},
			{
				to: "/parametres",
				label: "Paramètres",
				icon: "settings",
				num: "06",
				badge: false
			}
		];
		const APP_PREFIXES = [
			"/tableau-de-bord",
			"/lecons",
			"/communaute",
			"/messages",
			"/membres",
			"/profil",
			"/parametres",
			"/admin"
		];
		const isAppRoute = computed(() => APP_PREFIXES.some((prefix) => route.path === prefix || route.path.startsWith(`${prefix}/`)));
		const showAppShell = computed(() => Boolean(user.value) && isAppRoute.value);
		const appLinks = computed(() => {
			if (user.value?.role !== "admin") return baseAppLinks;
			return [...baseAppLinks, {
				to: "/admin",
				label: "Studio admin",
				icon: "pen",
				num: "07",
				badge: false
			}];
		});
		function isActive(path) {
			return route.path === path || route.path.startsWith(`${path}/`);
		}
		watch(() => user.value?.id, (id) => {
			if (id) {
				refreshUnread();
				if (!unreadTimer) unreadTimer = setInterval(refreshUnread, 15e3);
			} else unreadCount.value = 0;
		});
		watch(() => route.fullPath, () => {
			mobileOpen.value = false;
			if (user.value) refreshUnread();
		});
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(showAppShell)) {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen lg:grid lg:grid-cols-[252px_minmax(0,1fr)]" }, _attrs))} data-v-1324d698><aside class="hidden border-r border-base-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-7 lg:py-7" data-v-1324d698>`);
				_push(ssrRenderComponent(AppLogo_default, null, null, _parent));
				_push(`<div class="mt-10 flex items-center justify-between border-b border-base-300 pb-2" data-v-1324d698><p class="eyebrow" data-v-1324d698>Carnet d’étude</p><span class="mono text-[10px] tracking-[0.14em] text-base-content/35" data-v-1324d698>N° 01</span></div><nav class="mt-1 flex flex-col" aria-label="Navigation principale" data-v-1324d698><!--[-->`);
				ssrRenderList(unref(appLinks), (link) => {
					_push(ssrRenderNuxtLink(NuxtLink, {
						key: link.to,
						to: link.to,
						class: ["group relative flex items-center gap-3 border-b border-base-300/70 py-3 text-sm transition-colors last:border-b-0", isActive(link.to) ? "text-base-content" : "text-base-content/60 hover:text-base-content"]
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								if (isActive(link.to)) _push(`<span class="absolute -left-7 top-1/2 h-5 w-[3px] -translate-y-1/2 bg-primary" aria-hidden="true" data-v-1324d698${_scopeId}></span>`);
								else _push(`<!---->`);
								_push(`<span class="${ssrRenderClass([isActive(link.to) ? "text-primary" : "text-base-content/35", "mono w-5 text-[10px] tracking-widest"])}" data-v-1324d698${_scopeId}>${ssrInterpolate(link.num)}</span><span class="${ssrRenderClass([isActive(link.to) ? "font-semibold" : "", "flex-1"])}" data-v-1324d698${_scopeId}>${ssrInterpolate(link.label)}</span>`);
								if (link.badge && unref(unreadCount) > 0) _push(`<span class="mono bg-primary px-1.5 py-0.5 text-[9px] leading-none text-primary-content" data-v-1324d698${_scopeId}>${ssrInterpolate(unref(unreadCount) > 99 ? "99+" : unref(unreadCount))}</span>`);
								else _push(`<!---->`);
							} else return [
								isActive(link.to) ? (openBlock(), createBlock("span", {
									key: 0,
									class: "absolute -left-7 top-1/2 h-5 w-[3px] -translate-y-1/2 bg-primary",
									"aria-hidden": "true"
								})) : createCommentVNode("", true),
								createVNode("span", { class: ["mono w-5 text-[10px] tracking-widest", isActive(link.to) ? "text-primary" : "text-base-content/35"] }, toDisplayString(link.num), 3),
								createVNode("span", { class: ["flex-1", isActive(link.to) ? "font-semibold" : ""] }, toDisplayString(link.label), 3),
								link.badge && unref(unreadCount) > 0 ? (openBlock(), createBlock("span", {
									key: 1,
									class: "mono bg-primary px-1.5 py-0.5 text-[9px] leading-none text-primary-content"
								}, toDisplayString(unref(unreadCount) > 99 ? "99+" : unref(unreadCount)), 1)) : createCommentVNode("", true)
							];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></nav><div class="mt-auto space-y-5 pt-8" data-v-1324d698>`);
				_push(ssrRenderComponent(ThemeSwitcher_default, { placement: "top" }, null, _parent));
				_push(`<div class="rule pt-4" data-v-1324d698>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/profil",
					class: "flex items-center gap-3 py-1 transition-colors hover:text-primary"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(UserAvatar_default, {
								name: unref(user).pseudo,
								src: unref(user).avatarUrl,
								size: "sm"
							}, null, _parent, _scopeId));
							_push(`<span class="min-w-0 flex-1" data-v-1324d698${_scopeId}><span class="block truncate text-sm font-medium" data-v-1324d698${_scopeId}>${ssrInterpolate(unref(user).pseudo)}</span><span class="eyebrow" data-v-1324d698${_scopeId}>Mon profil</span></span>`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "chevron-right",
								size: 14,
								class: "text-base-content/35"
							}, null, _parent, _scopeId));
						} else return [
							createVNode(UserAvatar_default, {
								name: unref(user).pseudo,
								src: unref(user).avatarUrl,
								size: "sm"
							}, null, 8, ["name", "src"]),
							createVNode("span", { class: "min-w-0 flex-1" }, [createVNode("span", { class: "block truncate text-sm font-medium" }, toDisplayString(unref(user).pseudo), 1), createVNode("span", { class: "eyebrow" }, "Mon profil")]),
							createVNode(AppIcon_default, {
								name: "chevron-right",
								size: 14,
								class: "text-base-content/35"
							})
						];
					}),
					_: 1
				}, _parent));
				_push(`<button type="button" class="mt-3 inline-flex items-center gap-2 text-xs text-base-content/50 transition-colors hover:text-error" data-v-1324d698>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "logout",
					size: 14
				}, null, _parent));
				_push(` Se déconnecter </button></div></div></aside><div class="min-w-0" data-v-1324d698>`);
				_push(ssrRenderComponent(EmailVerificationBanner_default, null, null, _parent));
				_push(`<header class="flex h-14 items-center justify-between border-b border-t-2 border-b-base-300 border-t-primary px-4 lg:hidden" data-v-1324d698>`);
				_push(ssrRenderComponent(AppLogo_default, null, null, _parent));
				_push(`<div class="flex items-center gap-1" data-v-1324d698>`);
				_push(ssrRenderComponent(ThemeSwitcher_default, null, null, _parent));
				_push(`<button type="button" class="p-2"${ssrRenderAttr("aria-label", unref(mobileOpen) ? "Fermer le menu" : "Ouvrir le menu")}${ssrRenderAttr("aria-expanded", unref(mobileOpen))} data-v-1324d698>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(mobileOpen) ? "x" : "menu",
					size: 20
				}, null, _parent));
				_push(`</button></div></header>`);
				if (unref(mobileOpen)) {
					_push(`<div class="border-b border-base-300 bg-base-100 px-5 py-4 lg:hidden" data-v-1324d698><nav class="flex flex-col" aria-label="Navigation mobile" data-v-1324d698><!--[-->`);
					ssrRenderList(unref(appLinks), (link) => {
						_push(ssrRenderNuxtLink(NuxtLink, {
							key: link.to,
							to: link.to,
							class: ["flex items-center gap-3 border-b border-base-300/70 py-3 text-sm last:border-b-0", isActive(link.to) ? "font-semibold text-base-content" : "text-base-content/65"]
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									_push(`<span class="mono w-5 text-[10px] text-base-content/35" data-v-1324d698${_scopeId}>${ssrInterpolate(link.num)}</span> ${ssrInterpolate(link.label)} `);
									if (link.badge && unref(unreadCount) > 0) _push(`<span class="mono ml-auto text-[10px] text-accent" data-v-1324d698${_scopeId}>${ssrInterpolate(unref(unreadCount))}</span>`);
									else _push(`<!---->`);
								} else return [
									createVNode("span", { class: "mono w-5 text-[10px] text-base-content/35" }, toDisplayString(link.num), 1),
									createTextVNode(" " + toDisplayString(link.label) + " ", 1),
									link.badge && unref(unreadCount) > 0 ? (openBlock(), createBlock("span", {
										key: 0,
										class: "mono ml-auto text-[10px] text-accent"
									}, toDisplayString(unref(unreadCount)), 1)) : createCommentVNode("", true)
								];
							}),
							_: 2
						}, _parent));
					});
					_push(`<!--]--></nav><div class="mt-4 flex items-center justify-between border-t border-base-300 pt-4" data-v-1324d698>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/profil",
						class: "flex items-center gap-2.5 text-sm"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(UserAvatar_default, {
									name: unref(user).pseudo,
									src: unref(user).avatarUrl,
									size: "xs"
								}, null, _parent, _scopeId));
								_push(` ${ssrInterpolate(unref(user).pseudo)}`);
							} else return [createVNode(UserAvatar_default, {
								name: unref(user).pseudo,
								src: unref(user).avatarUrl,
								size: "xs"
							}, null, 8, ["name", "src"]), createTextVNode(" " + toDisplayString(unref(user).pseudo), 1)];
						}),
						_: 1
					}, _parent));
					_push(`<button type="button" class="inline-flex items-center gap-1.5 text-xs text-base-content/50 hover:text-error" data-v-1324d698>`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "logout",
						size: 14
					}, null, _parent));
					_push(` Déconnexion </button></div></div>`);
				} else _push(`<!---->`);
				_push(`<main class="mx-auto w-full max-w-[1120px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12" data-v-1324d698>`);
				ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
				_push(`</main></div></div>`);
			} else {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-screen flex-col" }, _attrs))} data-v-1324d698>`);
				_push(ssrRenderComponent(AppNavbar_default, null, null, _parent));
				_push(`<main class="flex-1" data-v-1324d698>`);
				ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
				_push(`</main>`);
				_push(ssrRenderComponent(AppFooter_default, null, null, _parent));
				_push(`</div>`);
			}
		};
	}
});
// app/layouts/default.vue
var _sfc_setup = default_vue_vue_type_script_setup_true_lang_default.setup;
default_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var default_default = /*#__PURE__*/ _plugin_vue_export_helper_default(default_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1324d698"]]);

export { default_default as default };
//# sourceMappingURL=default-CqkY_mvD.mjs.map
