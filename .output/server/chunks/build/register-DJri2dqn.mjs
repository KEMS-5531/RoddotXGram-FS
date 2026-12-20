import { u as useHead, c as useAuth, a as useRoute, b as useToast, A as AppIcon_default, s as ssrRenderNuxtLink, N as NuxtLink } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, x as ssrInterpolate, V as ssrRenderAttr, _ as includeBooleanAttr, $ as ssrRenderDynamicModel, g as ssrRenderComponent, z as withCtx, H as createTextVNode, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/register.vue?vue&type=script&setup=true&lang.ts
var register_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "register",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Créer un compte" });
		useAuth();
		useRoute();
		useToast();
		const pseudo = ref("");
		const email = ref("");
		const password = ref("");
		const confirm = ref("");
		const showPassword = ref(false);
		const loading = ref(false);
		const error = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "w-full max-w-sm" }, _attrs))}><p class="eyebrow">Rejoindre la communauté</p><h1 class="display mt-3 text-4xl">Ouvrir un carnet.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/60"> Quelques secondes suffisent pour commencer une leçon et rejoindre les discussions. </p><form class="mt-9 space-y-5" novalidate>`);
			if (unref(error)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(error))}</div>`);
			else _push(`<!---->`);
			_push(`<div><label for="pseudo" class="label-mono">Pseudo</label><input id="pseudo"${ssrRenderAttr("value", unref(pseudo))} type="text" autocomplete="username" maxlength="24" class="field mt-2" placeholder="3 à 24 caractères"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><div><label for="email" class="label-mono">Adresse e-mail</label><input id="email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" class="field mt-2" placeholder="vous@exemple.fr"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><div><label for="password" class="label-mono">Mot de passe</label><div class="relative mt-2"><input id="password"${ssrRenderDynamicModel(unref(showPassword) ? "text" : "password", unref(password), void 0)}${ssrRenderAttr("type", unref(showPassword) ? "text" : "password")} autocomplete="new-password" class="field pr-10" placeholder="8 caractères minimum"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}><button type="button" class="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-base-content/45 hover:text-base-content"${ssrRenderAttr("aria-label", unref(showPassword) ? "Masquer le mot de passe" : "Afficher le mot de passe")}>`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: unref(showPassword) ? "eye-off" : "eye",
				size: 17
			}, null, _parent));
			_push(`</button></div></div><div><label for="confirm" class="label-mono">Confirmer le mot de passe</label><input id="confirm"${ssrRenderDynamicModel(unref(showPassword) ? "text" : "password", unref(confirm), void 0)}${ssrRenderAttr("type", unref(showPassword) ? "text" : "password")} autocomplete="new-password" class="field mt-2" placeholder="Retapez votre mot de passe"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><button type="submit" class="btn btn-neutral w-full gap-2"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}>`);
			if (unref(loading)) _push(`<span class="loading loading-spinner loading-sm"></span>`);
			else _push(ssrRenderComponent(AppIcon_default, {
				name: "arrow-right",
				size: 16
			}, null, _parent));
			_push(` Créer mon compte </button></form><p class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60"> Déjà inscrit ? `);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/login",
				class: "ml-1 font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Se connecter `);
					else return [createTextVNode(" Se connecter ")];
				}),
				_: 1
			}, _parent));
			_push(`</p></div>`);
		};
	}
});
// app/pages/register.vue
var _sfc_setup = register_vue_vue_type_script_setup_true_lang_default.setup;
register_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/register.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var register_default = register_vue_vue_type_script_setup_true_lang_default;

export { register_default as default };
//# sourceMappingURL=register-DJri2dqn.mjs.map
