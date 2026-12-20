import { u as useHead, c as useAuth, t as useTheme, b as useToast, A as AppIcon_default, e as ssrRenderList, n as navigateTo } from '../virtual/entry.mjs';
import { a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { C as ConfirmDialog_default } from './ConfirmDialog-B6jQeizE.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, G as ssrRenderClass, V as ssrRenderAttr, g as ssrRenderComponent, a8 as ssrRenderStyle, x as ssrInterpolate, _ as includeBooleanAttr, $ as ssrRenderDynamicModel, E as ref, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/parametres.vue?vue&type=script&setup=true&lang.ts
var parametres_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "parametres",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Paramètres" });
		const { user, deleteAccount } = useAuth();
		const { palette, mode, PALETTES} = useTheme();
		const toast = useToast();
		const newEmail = ref("");
		const emailPassword = ref("");
		const emailSaving = ref(false);
		const emailError = ref("");
		const currentPassword = ref("");
		const newPassword = ref("");
		const confirmPassword = ref("");
		const showPasswords = ref(false);
		const passwordSaving = ref(false);
		const passwordError = ref("");
		const deletePassword = ref("");
		const deleteError = ref("");
		const confirmDeleteOpen = ref(false);
		const deleting = ref(false);
		async function confirmDeleteAccount() {
			if (deleting.value) return;
			deleting.value = true;
			deleteError.value = "";
			try {
				await deleteAccount(deletePassword.value);
				confirmDeleteOpen.value = false;
				toast.info("Votre compte a été supprimé. À bientôt.");
				await navigateTo("/");
			} catch (e) {
				confirmDeleteOpen.value = false;
				deleteError.value = apiErrorText(e, "Impossible de supprimer le compte.");
			} finally {
				deleting.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-3xl" }, _attrs))}><div><p class="eyebrow">Compte</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Paramètres</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60"> Gérez l’apparence de votre carnet, votre adresse e-mail, votre mot de passe et votre compte. </p></div>`);
			if (unref(user)) {
				_push(`<div class="mt-10 space-y-12"><section id="apparence"><div class="border-b border-base-300 pb-3"><h2 class="display text-2xl">Apparence</h2><p class="mt-1 text-sm text-base-content/55"> Choisissez le mode d’affichage et la palette d’encres. Vos préférences sont conservées sur cet appareil. </p></div><div class="mt-6 grid gap-8 sm:grid-cols-2"><div><p class="label-mono">Mode d’affichage</p><div class="mt-2 grid grid-cols-2 border border-base-300"><button type="button" class="${ssrRenderClass([unref(mode) === "light" ? "bg-base-content text-base-100" : "text-base-content/65 hover:bg-base-200", "px-3 py-2.5 text-sm transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(mode) === "light")}><span class="inline-flex items-center gap-2">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "sun",
					size: 15
				}, null, _parent));
				_push(` Clair </span></button><button type="button" class="${ssrRenderClass([unref(mode) === "dark" ? "bg-base-content text-base-100" : "text-base-content/65 hover:bg-base-200", "border-l border-base-300 px-3 py-2.5 text-sm transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(mode) === "dark")}><span class="inline-flex items-center gap-2">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "moon",
					size: 15
				}, null, _parent));
				_push(` Sombre </span></button></div></div><div><p class="label-mono">Palette</p><div class="mt-2 grid grid-cols-2 gap-2"><!--[-->`);
				ssrRenderList(unref(PALETTES), (item) => {
					_push(`<button type="button" class="${ssrRenderClass([unref(palette) === item.id ? "border-base-content" : "border-base-300 hover:border-base-content/40", "border p-2 text-left transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(palette) === item.id)}><span class="flex h-5 w-full"><!--[-->`);
					ssrRenderList(item.colors, (color) => {
						_push(`<span class="h-full flex-1" style="${ssrRenderStyle({ backgroundColor: color })}"></span>`);
					});
					_push(`<!--]--></span><span class="mt-1.5 flex items-center justify-between text-xs"><span>${ssrInterpolate(item.name)}</span>`);
					if (unref(palette) === item.id) _push(ssrRenderComponent(AppIcon_default, {
						name: "check",
						size: 12
					}, null, _parent));
					else _push(`<!---->`);
					_push(`</span></button>`);
				});
				_push(`<!--]--></div></div></div></section><section id="email"><div class="border-b border-base-300 pb-3"><div class="flex flex-wrap items-center justify-between gap-2"><h2 class="display text-2xl">Adresse e-mail</h2><span class="${ssrRenderClass([unref(user).emailVerified ? "text-success" : "text-warning", "mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em]"])}">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: unref(user).emailVerified ? "check" : "mail",
					size: 11
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(user).emailVerified ? "Vérifiée" : "Non vérifiée")}</span></div><p class="mt-1 text-sm text-base-content/55"> Adresse actuelle : <span class="font-medium text-base-content">${ssrInterpolate(unref(user).email)}</span></p></div>`);
				if (unref(user).emailVerified || unref(user).role === "admin") {
					_push(`<div class="mt-6"><form class="space-y-5" novalidate>`);
					if (unref(emailError)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(emailError))}</div>`);
					else _push(`<!---->`);
					_push(`<div class="grid gap-5 sm:grid-cols-2"><div><label for="settings-new-email" class="label-mono">Nouvelle adresse e-mail</label><input id="settings-new-email"${ssrRenderAttr("value", unref(newEmail))} type="email" autocomplete="email" class="field mt-2" placeholder="nouvelle@exemple.fr"${includeBooleanAttr(unref(emailSaving)) ? " disabled" : ""}></div><div><label for="settings-email-password" class="label-mono">Mot de passe actuel</label><input id="settings-email-password"${ssrRenderAttr("value", unref(emailPassword))} type="password" autocomplete="current-password" class="field mt-2" placeholder="Confirmez avec votre mot de passe"${includeBooleanAttr(unref(emailSaving)) ? " disabled" : ""}></div></div><div class="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-5"><p class="max-w-md text-xs leading-relaxed text-base-content/50"> Un lien de vérification sera envoyé à la nouvelle adresse. Elle devra être confirmée avant de pouvoir modifier à nouveau l’e-mail ou envoyer des messages. </p><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(emailSaving)) ? " disabled" : ""}>`);
					if (unref(emailSaving)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
					else _push(ssrRenderComponent(AppIcon_default, {
						name: "mail",
						size: 14
					}, null, _parent));
					_push(` Modifier l’e-mail </button></div></form></div>`);
				} else {
					_push(`<div class="mt-6 space-y-3 border border-warning/50 border-l-2 border-l-warning bg-warning/5 px-4 py-4"><p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "mail",
						size: 16,
						class: "mt-0.5 shrink-0 text-warning"
					}, null, _parent));
					_push(`<span> Votre adresse e-mail actuelle doit être vérifiée avant de pouvoir la modifier. Confirmez-la avec le lien reçu, ou demandez un nouveau lien. </span></p>`);
					_push(ssrRenderComponent(ResendVerificationButton_default, null, null, _parent));
					_push(`</div>`);
				}
				_push(`</section><section id="mot-de-passe"><div class="border-b border-base-300 pb-3"><h2 class="display text-2xl">Mot de passe</h2><p class="mt-1 text-sm text-base-content/55"> Votre mot de passe actuel est demandé pour confirmer tout changement. </p></div><form class="mt-6 space-y-5" novalidate>`);
				if (unref(passwordError)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(passwordError))}</div>`);
				else _push(`<!---->`);
				_push(`<div><label for="settings-current-password" class="label-mono">Mot de passe actuel</label><input id="settings-current-password"${ssrRenderDynamicModel(unref(showPasswords) ? "text" : "password", unref(currentPassword), void 0)}${ssrRenderAttr("type", unref(showPasswords) ? "text" : "password")} autocomplete="current-password" class="field mt-2" placeholder="Votre mot de passe actuel"${includeBooleanAttr(unref(passwordSaving)) ? " disabled" : ""}></div><div class="grid gap-5 sm:grid-cols-2"><div><label for="settings-new-password" class="label-mono">Nouveau mot de passe</label><input id="settings-new-password"${ssrRenderDynamicModel(unref(showPasswords) ? "text" : "password", unref(newPassword), void 0)}${ssrRenderAttr("type", unref(showPasswords) ? "text" : "password")} autocomplete="new-password" class="field mt-2" placeholder="8 caractères minimum"${includeBooleanAttr(unref(passwordSaving)) ? " disabled" : ""}></div><div><label for="settings-confirm-password" class="label-mono">Confirmer le nouveau mot de passe</label><input id="settings-confirm-password"${ssrRenderDynamicModel(unref(showPasswords) ? "text" : "password", unref(confirmPassword), void 0)}${ssrRenderAttr("type", unref(showPasswords) ? "text" : "password")} autocomplete="new-password" class="field mt-2" placeholder="Retapez le nouveau mot de passe"${includeBooleanAttr(unref(passwordSaving)) ? " disabled" : ""}></div></div><label class="flex cursor-pointer items-center gap-2 text-sm text-base-content/65"><input${ssrRenderDynamicModel("checkbox", unref(showPasswords), void 0)} type="checkbox" class="checkbox checkbox-primary checkbox-sm"> Afficher les mots de passe </label><div class="flex justify-end border-t border-base-300 pt-5"><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(passwordSaving)) ? " disabled" : ""}>`);
				if (unref(passwordSaving)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
				else _push(ssrRenderComponent(AppIcon_default, {
					name: "lock",
					size: 14
				}, null, _parent));
				_push(` Changer le mot de passe </button></div></form></section><section id="suppression"><div class="border-b border-error/40 pb-3"><h2 class="display text-2xl text-error">Supprimer le compte</h2><p class="mt-1 text-sm text-base-content/55"> Cette action est définitive : votre profil, vos leçons personnelles, vos sections, vos messages et votre photo de profil seront supprimés. </p></div><div class="mt-6 space-y-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-5">`);
				if (unref(deleteError)) _push(`<div role="alert" class="border border-error/40 bg-base-100 px-4 py-3 text-sm text-error">${ssrInterpolate(unref(deleteError))}</div>`);
				else _push(`<!---->`);
				_push(`<div><label for="settings-delete-password" class="label-mono">Confirmer avec votre mot de passe</label><input id="settings-delete-password"${ssrRenderAttr("value", unref(deletePassword))} type="password" autocomplete="current-password" class="field mt-2" placeholder="Votre mot de passe"${includeBooleanAttr(unref(deleting)) ? " disabled" : ""}></div><div class="flex justify-end"><button type="button" class="btn btn-error btn-sm gap-2"${includeBooleanAttr(unref(deleting)) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "trash",
					size: 14
				}, null, _parent));
				_push(` Supprimer le compte </button></div></div></section></div>`);
			} else _push(`<!---->`);
			_push(ssrRenderComponent(ConfirmDialog_default, {
				open: unref(confirmDeleteOpen),
				title: "Supprimer définitivement votre compte ?",
				message: `Le compte ${unref(user)?.pseudo ?? ""} (${unref(user)?.email ?? ""}) et toutes ses données seront supprimés sans possibilité de retour.`,
				"confirm-label": "Supprimer mon compte",
				loading: unref(deleting),
				onClose: ($event) => confirmDeleteOpen.value = false,
				onConfirm: confirmDeleteAccount
			}, null, _parent));
			_push(`</div>`);
		};
	}
});
// app/pages/parametres.vue
var _sfc_setup = parametres_vue_vue_type_script_setup_true_lang_default.setup;
parametres_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/parametres.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var parametres_default = parametres_vue_vue_type_script_setup_true_lang_default;

export { parametres_default as default };
//# sourceMappingURL=parametres-CIhYhEI2.mjs.map
