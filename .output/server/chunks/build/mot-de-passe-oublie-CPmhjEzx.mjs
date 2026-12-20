import { u as useHead, a as useRoute, b as useToast, A as AppIcon_default, s as ssrRenderNuxtLink, N as NuxtLink } from '../virtual/entry.mjs';
import { q as defineComponent, E as ref, v as ssrRenderAttrs, w as mergeProps, u as unref, x as ssrInterpolate, V as ssrRenderAttr, _ as includeBooleanAttr, g as ssrRenderComponent, $ as ssrRenderDynamicModel, z as withCtx, j as createVNode, H as createTextVNode, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/mot-de-passe-oublie.vue?vue&type=script&setup=true&lang.ts
var mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "mot-de-passe-oublie",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Mot de passe oublié" });
		const route = useRoute();
		useToast();
		const email = ref(typeof route.query.email === "string" ? route.query.email : "");
		const code = ref(typeof route.query.code === "string" ? route.query.code : "");
		const newPassword = ref("");
		const confirmPassword = ref("");
		const showPassword = ref(false);
		const step = ref(typeof route.query.code === "string" && route.query.code ? "reset" : "request");
		const loading = ref(false);
		const resending = ref(false);
		const error = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "w-full max-w-sm" }, _attrs))}><p class="eyebrow">Accès au compte</p>`);
			if (unref(step) === "request") {
				_push(`<!--[--><h1 class="display mt-3 text-4xl">Mot de passe oublié.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/60"> Indiquez l’adresse e-mail de votre compte. Nous vous enverrons un code de confirmation à 6 chiffres pour choisir un nouveau mot de passe. </p><form class="mt-9 space-y-6" novalidate>`);
				if (unref(error)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(error))}</div>`);
				else _push(`<!---->`);
				_push(`<div><label for="forgot-email" class="label-mono">Adresse e-mail</label><input id="forgot-email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" class="field mt-2" placeholder="vous@exemple.fr"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><button type="submit" class="btn btn-neutral w-full gap-2"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}>`);
				if (unref(loading)) _push(`<span class="loading loading-spinner loading-sm"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "mail",
					size: 16
				}, null, _parent));
				_push(` Recevoir le code </button></form><!--]-->`);
			} else if (unref(step) === "reset") {
				_push(`<!--[--><h1 class="display mt-3 text-4xl">Nouveau mot de passe.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/60"> Saisissez le code à 6 chiffres reçu par e-mail, puis choisissez un nouveau mot de passe. </p><form class="mt-9 space-y-5" novalidate>`);
				if (unref(error)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(error))}</div>`);
				else _push(`<!---->`);
				_push(`<div><label for="reset-email" class="label-mono">Adresse e-mail</label><input id="reset-email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" class="field mt-2"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><div><label for="reset-code" class="label-mono">Code de confirmation</label><input id="reset-code"${ssrRenderAttr("value", unref(code))} type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="field mt-2 font-mono tracking-[0.3em]" placeholder="000000"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}><p class="mt-1.5 text-xs text-base-content/45">Le code est valable 15 minutes.</p></div><div><label for="reset-password" class="label-mono">Nouveau mot de passe</label><div class="relative mt-2"><input id="reset-password"${ssrRenderDynamicModel(unref(showPassword) ? "text" : "password", unref(newPassword), void 0)}${ssrRenderAttr("type", unref(showPassword) ? "text" : "password")} autocomplete="new-password" class="field pr-10" placeholder="8 caractères minimum"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}><button type="button" class="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-base-content/45 hover:text-base-content"${ssrRenderAttr("aria-label", unref(showPassword) ? "Masquer le mot de passe" : "Afficher le mot de passe")}>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(showPassword) ? "eye-off" : "eye",
					size: 17
				}, null, _parent));
				_push(`</button></div></div><div><label for="reset-confirm" class="label-mono">Confirmer le mot de passe</label><input id="reset-confirm"${ssrRenderDynamicModel(unref(showPassword) ? "text" : "password", unref(confirmPassword), void 0)}${ssrRenderAttr("type", unref(showPassword) ? "text" : "password")} autocomplete="new-password" class="field mt-2" placeholder="Retapez le nouveau mot de passe"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}></div><button type="submit" class="btn btn-neutral w-full gap-2"${includeBooleanAttr(unref(loading)) ? " disabled" : ""}>`);
				if (unref(loading)) _push(`<span class="loading loading-spinner loading-sm"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "check",
					size: 16
				}, null, _parent));
				_push(` Réinitialiser le mot de passe </button><div class="flex items-center justify-between gap-3 border-t border-base-300 pt-4 text-xs text-base-content/55"><button type="button" class="link link-hover"${includeBooleanAttr(unref(resending) || unref(loading)) ? " disabled" : ""}>${ssrInterpolate(unref(resending) ? "Envoi…" : "Renvoyer un code")}</button><button type="button" class="link link-hover">Changer d’adresse</button></div></form><!--]-->`);
			} else {
				_push(`<!--[--><span class="grid h-12 w-12 place-items-center border border-success/50 text-success">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "check",
					size: 22
				}, null, _parent));
				_push(`</span><h1 class="display mt-5 text-3xl leading-tight">Mot de passe réinitialisé.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/65"> Vous pouvez maintenant vous connecter avec votre nouveau mot de passe. </p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/login",
					class: "btn btn-neutral mt-7 gap-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 15
							}, null, _parent, _scopeId));
							_push(` Se connecter `);
						} else return [createVNode(AppIcon_default, {
							name: "arrow-right",
							size: 15
						}), createTextVNode(" Se connecter ")];
					}),
					_: 1
				}, _parent));
				_push(`<!--]-->`);
			}
			if (unref(step) !== "done") {
				_push(`<p class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60">`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/login",
					class: "font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Retour à la connexion `);
						else return [createTextVNode(" Retour à la connexion ")];
					}),
					_: 1
				}, _parent));
				_push(`</p>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/mot-de-passe-oublie.vue
var _sfc_setup = mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default.setup;
mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/mot-de-passe-oublie.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var mot_de_passe_oublie_default = mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default;

export { mot_de_passe_oublie_default as default };
//# sourceMappingURL=mot-de-passe-oublie-CPmhjEzx.mjs.map
