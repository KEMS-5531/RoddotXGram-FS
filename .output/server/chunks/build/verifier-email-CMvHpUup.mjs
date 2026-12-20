import { u as useHead, a as useRoute, o as useAuthUser, A as AppIcon_default, s as ssrRenderNuxtLink, N as NuxtLink } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, x as ssrInterpolate, g as ssrRenderComponent, z as withCtx, j as createVNode, H as createTextVNode, a5 as toDisplayString, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/verifier-email.vue?vue&type=script&setup=true&lang.ts
var verifier_email_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "verifier-email",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Vérification de l’adresse e-mail" });
		const route = useRoute();
		const authUser = useAuthUser();
		const token = typeof route.query.token === "string" ? route.query.token.trim() : "";
		const state = ref(token ? "loading" : "error");
		const message = ref(token ? "Vérification de votre adresse e-mail…" : "Ce lien de vérification est incomplet ou invalide.");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "w-full max-w-md" }, _attrs))}><p class="eyebrow">Confirmation d’adresse e-mail</p>`);
			if (unref(state) === "loading") _push(`<div class="mt-6 flex items-center gap-3 border border-base-300 bg-base-100 px-5 py-6"><span class="loading loading-spinner loading-sm"></span><p class="text-sm text-base-content/70">${ssrInterpolate(unref(message))}</p></div>`);
			else if (unref(state) === "success") {
				_push(`<div class="mt-6"><span class="grid h-12 w-12 place-items-center border border-success/50 text-success">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "check",
					size: 22
				}, null, _parent));
				_push(`</span><h1 class="display mt-5 text-3xl leading-tight">Adresse e-mail vérifiée.</h1><p class="mt-3 text-sm leading-relaxed text-base-content/65"> Merci ! Vous pouvez désormais créer des discussions et envoyer des messages dans la communauté et en privé. </p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: unref(authUser) ? "/tableau-de-bord" : "/login",
					class: "btn btn-neutral mt-7 gap-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 15
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(authUser) ? "Aller au tableau de bord" : "Se connecter")}`);
						} else return [createVNode(AppIcon_default, {
							name: "arrow-right",
							size: 15
						}), createTextVNode(" " + toDisplayString(unref(authUser) ? "Aller au tableau de bord" : "Se connecter"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else {
				_push(`<div class="mt-6"><div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(message))}</div><p class="mt-4 text-sm leading-relaxed text-base-content/65"> Connectez-vous puis demandez un nouveau lien de vérification depuis votre profil. </p><div class="mt-6 flex flex-wrap gap-2">`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: unref(authUser) ? "/profil" : "/login",
					class: "btn btn-neutral btn-sm gap-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 14
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(authUser) ? "Aller à mon profil" : "Se connecter")}`);
						} else return [createVNode(AppIcon_default, {
							name: "arrow-right",
							size: 14
						}), createTextVNode(" " + toDisplayString(unref(authUser) ? "Aller à mon profil" : "Se connecter"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div></div>`);
			}
			_push(`</div>`);
		};
	}
});
// app/pages/verifier-email.vue
var _sfc_setup = verifier_email_vue_vue_type_script_setup_true_lang_default.setup;
verifier_email_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/verifier-email.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var verifier_email_default = verifier_email_vue_vue_type_script_setup_true_lang_default;

export { verifier_email_default as default };
//# sourceMappingURL=verifier-email-CMvHpUup.mjs.map
