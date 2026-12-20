import { u as useHead, c as useAuth, a as useRoute, b as useToast, s as ssrRenderNuxtLink, N as NuxtLink, A as AppIcon_default } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, x as ssrInterpolate, V as ssrRenderAttr, _ as includeBooleanAttr, z as withCtx, H as createTextVNode, $ as ssrRenderDynamicModel, g as ssrRenderComponent, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/login.vue?vue&type=script&setup=true&lang.ts
var login_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "login",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Connexion" });
		useAuth();
		useRoute();
		useToast();
		const identifier = ref("");
		const password = ref("");
		const showPassword = ref(false);
		const loading = ref(false);
		const error = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "w-full max-w-sm" }, _attrs))}><p class="eyebrow">Espace membre</p><h1 class="display mt-3 text-4xl">Bon retour.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/60"> Retrouvez vos leçons en cours, votre feuille de route et vos conversations. </p><form class="mt-9 space-y-6" novalidate>`);
			if (unref(error)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(error))}</div>`);
			else _push(`<!---->`);
			_push(`<div><label for="identifier" class="label-mono">Pseudo ou e-mail</label><input id="identifier"${ssrRenderAttr("value", unref(identifier))} type="text" autocomplete="username" class="field mt-2" placeholder="camille ou camille@exemple.fr"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><div><div class="flex items-center justify-between gap-2"><label for="password" class="label-mono">Mot de passe</label>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/mot-de-passe-oublie",
				class: "mb-[0.35rem] text-xs text-base-content/55 underline decoration-base-content/25 underline-offset-2 hover:text-base-content"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Mot de passe oublié ? `);
					else return [createTextVNode(" Mot de passe oublié ? ")];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="relative mt-2"><input id="password"${ssrRenderDynamicModel(unref(showPassword) ? "text" : "password", unref(password), void 0)}${ssrRenderAttr("type", unref(showPassword) ? "text" : "password")} autocomplete="current-password" class="field pr-10" placeholder="Votre mot de passe"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}><button type="button" class="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-base-content/45 hover:text-base-content"${ssrRenderAttr("aria-label", unref(showPassword) ? "Masquer le mot de passe" : "Afficher le mot de passe")}>`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: unref(showPassword) ? "eye-off" : "eye",
				size: 17
			}, null, _parent));
			_push(`</button></div></div><button type="submit" class="btn btn-neutral w-full gap-2"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}>`);
			if (unref(loading)) _push(`<span class="loading loading-spinner loading-sm"></span>`);
			else _push(ssrRenderComponent(AppIcon_default, {
				name: "arrow-right",
				size: 16
			}, null, _parent));
			_push(` Se connecter </button></form><p class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60"> Pas encore de carnet ? `);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/register",
				class: "ml-1 font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Créer un compte `);
					else return [createTextVNode(" Créer un compte ")];
				}),
				_: 1
			}, _parent));
			_push(`</p></div>`);
		};
	}
});
// app/pages/login.vue
var _sfc_setup = login_vue_vue_type_script_setup_true_lang_default.setup;
login_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/login.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var login_default = login_vue_vue_type_script_setup_true_lang_default;

export { login_default as default };
//# sourceMappingURL=login-BP3RmYni.mjs.map
