import { u as useHead, b as useToast, c as useAuth, a as useRoute, A as AppIcon_default, e as ssrRenderList, r as renderList, $ as $fetch$1, n as navigateTo } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { A as AppModal_default, a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { U as UserAvatar_default } from './UserAvatar-Kmy5339Z.mjs';
import { C as ConfirmDialog_default } from './ConfirmDialog-B6jQeizE.mjs';
import { q as defineComponent, Y as withAsyncContext, E as ref, v as ssrRenderAttrs, G as ssrRenderClass, u as unref, g as ssrRenderComponent, x as ssrInterpolate, V as ssrRenderAttr, _ as includeBooleanAttr, a9 as ssrLooseContain, aa as ssrLooseEqual, z as withCtx, j as createVNode, ab as withModifiers, ac as withDirectives, ad as vModelText, a6 as openBlock, a7 as createBlock, U as Fragment, a5 as toDisplayString, ae as vModelSelect, O as createCommentVNode, H as createTextVNode, y as computed, r as reactive, $ as ssrRenderDynamicModel, af as vModelCheckbox, Z as watch, w as mergeProps, a8 as ssrRenderStyle, W as useSSRContext } from '../_/vue.mjs';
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

// app/components/AdminUsers.vue?vue&type=script&setup=true&lang.ts
var AdminUsers_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AdminUsers",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const toast = useToast();
		const { user: currentUser, refreshUser, logout } = useAuth();
		const { data, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/admin/users", "$XkgmhjQtKD")), __temp = await __temp, __restore(), __temp);
		const users = computed(() => data.value?.users ?? []);
		const search = ref("");
		const filteredUsers = computed(() => {
			const term = search.value.trim().toLowerCase();
			if (!term) return users.value;
			return users.value.filter((item) => [
				item.pseudo,
				item.email,
				item.bio,
				item.role
			].some((value) => value.toLowerCase().includes(term)));
		});
		const editOpen = ref(false);
		const editingId = ref(null);
		const editingUser = computed(() => users.value.find((item) => item.id === editingId.value) ?? null);
		const saving = ref(false);
		const form = reactive({
			pseudo: "",
			email: "",
			bio: "",
			role: "user",
			emailVerified: false,
			password: ""
		});
		const avatarInput = ref(null);
		const uploadingAvatar = ref(false);
		const deletingAvatar = ref(false);
		const deleteTarget = ref(null);
		const deleting = ref(false);
		function formatDate(value) {
			return new Date(value).toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short",
				year: "numeric"
			});
		}
		function closeEdit() {
			if (saving.value || uploadingAvatar.value) return;
			editOpen.value = false;
			editingId.value = null;
		}
		function applyUserUpdate(updated) {
			if (!data.value) return;
			data.value = { users: data.value.users.map((item) => item.id === updated.id ? updated : item) };
		}
		async function saveEdit() {
			if (!editingId.value || saving.value) return;
			saving.value = true;
			try {
				const body = {
					pseudo: form.pseudo,
					email: form.email,
					bio: form.bio,
					role: form.role,
					emailVerified: form.emailVerified
				};
				if (form.password) body.password = form.password;
				applyUserUpdate((await $fetch$1(`/api/admin/users/${editingId.value}`, {
					method: "PATCH",
					body
				})).user);
				if (editingId.value === currentUser.value?.id) await refreshUser();
				editOpen.value = false;
				editingId.value = null;
				toast.success("Compte mis à jour.");
			} catch (error) {
				toast.error(apiErrorText(error, "Impossible de mettre à jour ce compte."));
			} finally {
				saving.value = false;
			}
		}
		function pickAvatar() {
			avatarInput.value?.click();
		}
		async function onAvatarSelected(event) {
			const input = event.target;
			const file = input.files?.[0];
			input.value = "";
			if (!file || !editingId.value || uploadingAvatar.value) return;
			uploadingAvatar.value = true;
			try {
				const formData = new FormData();
				formData.append("file", file);
				const res = await $fetch$1(`/api/admin/users/${editingId.value}/avatar`, {
					method: "POST",
					body: formData
				});
				const target = editingUser.value;
				if (target) applyUserUpdate({
					...target,
					avatarUrl: res.avatarUrl
				});
				if (editingId.value === currentUser.value?.id) await refreshUser();
				toast.success("Photo de profil mise à jour.");
			} catch (error) {
				toast.error(apiErrorText(error, "Import de la photo impossible."));
			} finally {
				uploadingAvatar.value = false;
			}
		}
		async function removeAvatar() {
			if (!editingId.value || deletingAvatar.value) return;
			deletingAvatar.value = true;
			try {
				await $fetch$1(`/api/admin/users/${editingId.value}/avatar`, { method: "DELETE" });
				const target = editingUser.value;
				if (target) applyUserUpdate({
					...target,
					avatarUrl: null
				});
				if (editingId.value === currentUser.value?.id) await refreshUser();
				toast.success("Photo de profil supprimée.");
			} catch (error) {
				toast.error(apiErrorText(error, "Suppression de la photo impossible."));
			} finally {
				deletingAvatar.value = false;
			}
		}
		async function confirmDelete() {
			const target = deleteTarget.value;
			if (!target || deleting.value) return;
			deleting.value = true;
			try {
				await $fetch$1(`/api/admin/users/${target.id}`, { method: "DELETE" });
				deleteTarget.value = null;
				if (target.id === currentUser.value?.id) {
					await logout();
					await navigateTo("/");
					return;
				}
				await refresh();
				toast.success("Compte supprimé.");
			} catch (error) {
				toast.error(apiErrorText(error, "Suppression du compte impossible."));
			} finally {
				deleting.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(_attrs)}><div class="flex flex-wrap items-end justify-between gap-5 border-b-2 border-base-content pb-6"><div><p class="eyebrow">Gestion des comptes · accès administrateur</p><h2 class="display mt-2 text-4xl sm:text-5xl">Membres du site</h2><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65"> Modifiez n’importe quel profil, changez un rôle, validez une adresse e-mail, réinitialisez un mot de passe ou supprimez définitivement un compte avec tout son contenu. </p></div><button type="button" class="btn btn-outline btn-sm gap-2"${includeBooleanAttr(unref(pending)) ? " disabled" : ""}>`);
			if (unref(pending)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
			else _push(ssrRenderComponent(AppIcon_default, {
				name: "refresh",
				size: 14
			}, null, _parent));
			_push(` Actualiser </button></div><div class="mt-6 flex flex-wrap items-center gap-4"><label class="relative block w-full max-w-sm"><span class="sr-only">Rechercher un membre</span>`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "search",
				size: 15,
				class: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40"
			}, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(search))} type="search" class="field w-full pl-9" placeholder="Rechercher par pseudo, e-mail, bio…"></label><span class="stamp">${ssrInterpolate(unref(filteredUsers).length)} membre${ssrInterpolate(unref(filteredUsers).length > 1 ? "s" : "")}</span></div>`);
			if (unref(pending) && !unref(users).length) _push(`<p class="mt-6 flex items-center gap-2 text-xs text-base-content/50"><span class="loading loading-spinner loading-xs"></span> Chargement des membres… </p>`);
			else if (!unref(filteredUsers).length) _push(`<p class="mt-6 border border-dashed border-base-300 p-6 text-sm text-base-content/55"> Aucun membre ne correspond à cette recherche. </p>`);
			else {
				_push(`<ul class="mt-5 flex flex-col"><!--[-->`);
				ssrRenderList(unref(filteredUsers), (item) => {
					_push(`<li class="border-b border-base-300/70 py-4"><div class="flex flex-wrap items-start gap-4">`);
					_push(ssrRenderComponent(UserAvatar_default, {
						name: item.pseudo,
						src: item.avatarUrl,
						size: "md"
					}, null, _parent));
					_push(`<div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><span class="font-display text-lg leading-none">${ssrInterpolate(item.pseudo)}</span>`);
					if (item.id === unref(currentUser)?.id) _push(`<span class="badge badge-outline badge-sm">Vous</span>`);
					else _push(`<!---->`);
					if (item.role === "admin") _push(`<span class="mono border border-accent px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-accent"> Admin </span>`);
					else _push(`<!---->`);
					_push(`<span class="${ssrRenderClass([item.emailVerified ? "border-success text-success" : "border-warning text-warning", "mono border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em]"])}">${ssrInterpolate(item.emailVerified ? "E-mail vérifié" : "E-mail non vérifié")}</span></div><p class="mono mt-1 break-all text-[11px] text-base-content/55">${ssrInterpolate(item.email)}</p>`);
					if (item.bio) _push(`<p class="mt-1.5 max-w-2xl text-xs leading-relaxed text-base-content/60">${ssrInterpolate(item.bio)}</p>`);
					else _push(`<!---->`);
					_push(`<p class="mono mt-1.5 text-[10px] uppercase tracking-[0.08em] text-base-content/35"> Membre n°${ssrInterpolate(item.id)} · inscrit le ${ssrInterpolate(formatDate(item.createdAt))}</p></div><div class="flex shrink-0 flex-wrap gap-2"><button type="button" class="btn btn-outline btn-sm gap-2">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "edit",
						size: 13
					}, null, _parent));
					_push(` Modifier </button><button type="button" class="btn btn-ghost btn-sm gap-2 text-error hover:bg-error/10">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "trash",
						size: 13
					}, null, _parent));
					_push(` Supprimer </button></div></div></li>`);
				});
				_push(`<!--]--></ul>`);
			}
			_push(ssrRenderComponent(AppModal_default, {
				open: unref(editOpen),
				title: `Modifier ${unref(editingUser)?.pseudo ?? "le membre"}`,
				subtitle: `Compte n°${unref(editingId) ?? ""}`,
				"max-width": "max-w-2xl",
				onClose: closeEdit
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<form class="space-y-4" novalidate${_scopeId}><div class="flex flex-wrap items-center gap-4 border border-base-300 bg-base-200/30 p-4"${_scopeId}>`);
						_push(ssrRenderComponent(UserAvatar_default, {
							name: unref(editingUser)?.pseudo ?? "Membre",
							src: unref(editingUser)?.avatarUrl ?? null,
							size: "lg"
						}, null, _parent, _scopeId));
						_push(`<div class="min-w-0 flex-1"${_scopeId}><p class="label-mono"${_scopeId}>Photo de profil</p><p class="mt-1 text-xs text-base-content/50"${_scopeId}> Format JPG, PNG, WEBP ou GIF. Taille illimitée pour l’administration. </p><div class="mt-2 flex flex-wrap gap-2"${_scopeId}><button type="button" class="btn btn-outline btn-xs gap-1.5"${includeBooleanAttr(unref(uploadingAvatar)) ? " disabled" : ""}${_scopeId}>`);
						if (unref(uploadingAvatar)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
						else _push(ssrRenderComponent(AppIcon_default, {
							name: "upload",
							size: 12
						}, null, _parent, _scopeId));
						_push(` Changer la photo </button>`);
						if (unref(editingUser)?.avatarUrl) {
							_push(`<button type="button" class="btn btn-ghost btn-xs gap-1.5 text-error"${includeBooleanAttr(unref(deletingAvatar)) ? " disabled" : ""}${_scopeId}>`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "trash",
								size: 12
							}, null, _parent, _scopeId));
							_push(` Retirer </button>`);
						} else _push(`<!---->`);
						_push(`</div><input type="file" class="hidden" accept="image/jpeg,image/png,image/webp,image/gif"${_scopeId}></div></div><div class="grid gap-4 sm:grid-cols-2"${_scopeId}><div${_scopeId}><label for="admin-user-pseudo" class="label-mono"${_scopeId}>Pseudo</label><input id="admin-user-pseudo"${ssrRenderAttr("value", unref(form).pseudo)} type="text" maxlength="24" class="field mt-2"${includeBooleanAttr(unref(saving)) ? " disabled" : ""} required${_scopeId}></div><div${_scopeId}><label for="admin-user-email" class="label-mono"${_scopeId}>Adresse e-mail</label><input id="admin-user-email"${ssrRenderAttr("value", unref(form).email)} type="email" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(saving)) ? " disabled" : ""} required${_scopeId}></div></div><div${_scopeId}><label for="admin-user-bio" class="label-mono"${_scopeId}>Biographie</label><textarea id="admin-user-bio" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(form).bio)}</textarea></div><div class="grid gap-4 sm:grid-cols-2"${_scopeId}><div${_scopeId}><label for="admin-user-role" class="label-mono"${_scopeId}>Rôle</label><select id="admin-user-role" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}><option value="user"${includeBooleanAttr(Array.isArray(unref(form).role) ? ssrLooseContain(unref(form).role, "user") : ssrLooseEqual(unref(form).role, "user")) ? " selected" : ""}${_scopeId}>Membre</option><option value="admin"${includeBooleanAttr(Array.isArray(unref(form).role) ? ssrLooseContain(unref(form).role, "admin") : ssrLooseEqual(unref(form).role, "admin")) ? " selected" : ""}${_scopeId}>Administrateur</option></select></div><div${_scopeId}><label for="admin-user-password" class="label-mono"${_scopeId}>Nouveau mot de passe</label><input id="admin-user-password"${ssrRenderAttr("value", unref(form).password)} type="password" minlength="8" maxlength="200" autocomplete="new-password" class="field mt-2" placeholder="Laisser vide pour ne pas changer"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}></div></div><label class="flex items-start gap-3 border border-base-300 bg-base-200/30 p-3.5"${_scopeId}><input${ssrRenderDynamicModel("checkbox", unref(form).emailVerified, void 0)} type="checkbox" class="checkbox checkbox-sm mt-0.5"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}><span${_scopeId}><span class="block text-sm font-semibold"${_scopeId}>Adresse e-mail vérifiée</span><span class="mt-0.5 block text-xs text-base-content/55"${_scopeId}> Cochez pour valider manuellement l’adresse e-mail du membre, décochez pour retirer la vérification. </span></span></label>`);
						if (unref(form).password) _push(`<p class="text-xs leading-relaxed text-base-content/50"${_scopeId}> Changer le mot de passe déconnectera toutes les sessions du membre${ssrInterpolate(unref(editingId) === unref(currentUser)?.id ? " (sauf la vôtre)" : "")}. </p>`);
						else _push(`<!---->`);
						_push(`<div class="flex justify-end gap-2 border-t border-base-300 pt-4"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}>Annuler</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(saving)) ? " disabled" : ""}${_scopeId}>`);
						if (unref(saving)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
						else _push(`<!---->`);
						_push(` Enregistrer </button></div></form>`);
					} else return [createVNode("form", {
						class: "space-y-4",
						novalidate: "",
						onSubmit: withModifiers(saveEdit, ["prevent"])
					}, [
						createVNode("div", { class: "flex flex-wrap items-center gap-4 border border-base-300 bg-base-200/30 p-4" }, [createVNode(UserAvatar_default, {
							name: unref(editingUser)?.pseudo ?? "Membre",
							src: unref(editingUser)?.avatarUrl ?? null,
							size: "lg"
						}, null, 8, ["name", "src"]), createVNode("div", { class: "min-w-0 flex-1" }, [
							createVNode("p", { class: "label-mono" }, "Photo de profil"),
							createVNode("p", { class: "mt-1 text-xs text-base-content/50" }, " Format JPG, PNG, WEBP ou GIF. Taille illimitée pour l’administration. "),
							createVNode("div", { class: "mt-2 flex flex-wrap gap-2" }, [createVNode("button", {
								type: "button",
								class: "btn btn-outline btn-xs gap-1.5",
								disabled: unref(uploadingAvatar),
								onClick: pickAvatar
							}, [unref(uploadingAvatar) ? (openBlock(), createBlock("span", {
								key: 0,
								class: "loading loading-spinner loading-xs"
							})) : (openBlock(), createBlock(AppIcon_default, {
								key: 1,
								name: "upload",
								size: 12
							})), createTextVNode(" Changer la photo ")], 8, ["disabled"]), unref(editingUser)?.avatarUrl ? (openBlock(), createBlock("button", {
								key: 0,
								type: "button",
								class: "btn btn-ghost btn-xs gap-1.5 text-error",
								disabled: unref(deletingAvatar),
								onClick: removeAvatar
							}, [createVNode(AppIcon_default, {
								name: "trash",
								size: 12
							}), createTextVNode(" Retirer ")], 8, ["disabled"])) : createCommentVNode("", true)]),
							createVNode("input", {
								ref_key: "avatarInput",
								ref: avatarInput,
								type: "file",
								class: "hidden",
								accept: "image/jpeg,image/png,image/webp,image/gif",
								onChange: onAvatarSelected
							}, null, 544)
						])]),
						createVNode("div", { class: "grid gap-4 sm:grid-cols-2" }, [createVNode("div", null, [createVNode("label", {
							for: "admin-user-pseudo",
							class: "label-mono"
						}, "Pseudo"), withDirectives(createVNode("input", {
							id: "admin-user-pseudo",
							"onUpdate:modelValue": ($event) => unref(form).pseudo = $event,
							type: "text",
							maxlength: "24",
							class: "field mt-2",
							disabled: unref(saving),
							required: ""
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).pseudo]])]), createVNode("div", null, [createVNode("label", {
							for: "admin-user-email",
							class: "label-mono"
						}, "Adresse e-mail"), withDirectives(createVNode("input", {
							id: "admin-user-email",
							"onUpdate:modelValue": ($event) => unref(form).email = $event,
							type: "email",
							maxlength: "120",
							class: "field mt-2",
							disabled: unref(saving),
							required: ""
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).email]])])]),
						createVNode("div", null, [createVNode("label", {
							for: "admin-user-bio",
							class: "label-mono"
						}, "Biographie"), withDirectives(createVNode("textarea", {
							id: "admin-user-bio",
							"onUpdate:modelValue": ($event) => unref(form).bio = $event,
							rows: "3",
							maxlength: "300",
							class: "textarea mt-2 w-full border-base-300",
							disabled: unref(saving)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).bio]])]),
						createVNode("div", { class: "grid gap-4 sm:grid-cols-2" }, [createVNode("div", null, [createVNode("label", {
							for: "admin-user-role",
							class: "label-mono"
						}, "Rôle"), withDirectives(createVNode("select", {
							id: "admin-user-role",
							"onUpdate:modelValue": ($event) => unref(form).role = $event,
							class: "select mt-2 w-full border-base-300",
							disabled: unref(saving)
						}, [createVNode("option", { value: "user" }, "Membre"), createVNode("option", { value: "admin" }, "Administrateur")], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(form).role]])]), createVNode("div", null, [createVNode("label", {
							for: "admin-user-password",
							class: "label-mono"
						}, "Nouveau mot de passe"), withDirectives(createVNode("input", {
							id: "admin-user-password",
							"onUpdate:modelValue": ($event) => unref(form).password = $event,
							type: "password",
							minlength: "8",
							maxlength: "200",
							autocomplete: "new-password",
							class: "field mt-2",
							placeholder: "Laisser vide pour ne pas changer",
							disabled: unref(saving)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).password]])])]),
						createVNode("label", { class: "flex items-start gap-3 border border-base-300 bg-base-200/30 p-3.5" }, [withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).emailVerified = $event,
							type: "checkbox",
							class: "checkbox checkbox-sm mt-0.5",
							disabled: unref(saving)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelCheckbox, unref(form).emailVerified]]), createVNode("span", null, [createVNode("span", { class: "block text-sm font-semibold" }, "Adresse e-mail vérifiée"), createVNode("span", { class: "mt-0.5 block text-xs text-base-content/55" }, " Cochez pour valider manuellement l’adresse e-mail du membre, décochez pour retirer la vérification. ")])]),
						unref(form).password ? (openBlock(), createBlock("p", {
							key: 0,
							class: "text-xs leading-relaxed text-base-content/50"
						}, " Changer le mot de passe déconnectera toutes les sessions du membre" + toDisplayString(unref(editingId) === unref(currentUser)?.id ? " (sauf la vôtre)" : "") + ". ", 1)) : createCommentVNode("", true),
						createVNode("div", { class: "flex justify-end gap-2 border-t border-base-300 pt-4" }, [createVNode("button", {
							type: "button",
							class: "btn btn-ghost btn-sm",
							disabled: unref(saving),
							onClick: closeEdit
						}, "Annuler", 8, ["disabled"]), createVNode("button", {
							type: "submit",
							class: "btn btn-neutral btn-sm gap-2",
							disabled: unref(saving)
						}, [unref(saving) ? (openBlock(), createBlock("span", {
							key: 0,
							class: "loading loading-spinner loading-xs"
						})) : createCommentVNode("", true), createTextVNode(" Enregistrer ")], 8, ["disabled"])])
					], 32)];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(ConfirmDialog_default, {
				open: Boolean(unref(deleteTarget)),
				title: "Supprimer ce compte ?",
				message: `Le compte « ${unref(deleteTarget)?.pseudo ?? ""} » (${unref(deleteTarget)?.email ?? ""}), ses leçons personnelles, ses sections, ses messages et sa photo de profil seront définitivement supprimés.`,
				"confirm-label": "Supprimer le compte",
				loading: unref(deleting),
				onClose: ($event) => deleteTarget.value = null,
				onConfirm: confirmDelete
			}, null, _parent));
			_push(`</section>`);
		};
	}
});
// app/components/AdminUsers.vue
var _sfc_setup$2 = AdminUsers_vue_vue_type_script_setup_true_lang_default.setup;
AdminUsers_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AdminUsers.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var AdminUsers_default = Object.assign(AdminUsers_vue_vue_type_script_setup_true_lang_default, { __name: "AdminUsers" });
// app/components/RichEditor.vue?vue&type=script&setup=true&lang.ts
var RichEditor_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "RichEditor",
	__ssrInlineRender: true,
	props: {
		modelValue: {},
		placeholder: { default: "Écrivez ici…" },
		minHeight: { default: "320px" }
	},
	emits: ["update:modelValue"],
	setup(__props, { expose: __expose, emit: __emit }) {
		const props = __props;
		useToast();
		const el = ref(null);
		const focused = ref(false);
		const uploadingFile = ref(false);
		function syncFromProp(value) {
			if (!el.value) return;
			if (el.value.innerHTML !== value) el.value.innerHTML = value;
		}
		watch(() => props.modelValue, (value) => {
			if (focused.value) return;
			syncFromProp(value || "");
		});
		__expose({ focus: () => el.value?.focus() });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: ["rich-shell", { "is-focused": unref(focused) }] }, _attrs))}><div class="rich-toolbar" role="toolbar" aria-label="Mise en forme du texte"><button type="button" title="Gras"><strong>G</strong></button><button type="button" title="Italique"><em>I</em></button><button type="button" title="Souligné"><u>S</u></button><button type="button" title="Barré"><s>B</s></button><span class="rich-sep" aria-hidden="true"></span><button type="button" title="Titre">Titre</button><button type="button" title="Sous-titre">Sous-titre</button><button type="button" title="Paragraphe">Texte</button><button type="button" title="Citation">Citation</button><span class="rich-sep" aria-hidden="true"></span><button type="button" title="Liste à puces">Liste</button><button type="button" title="Liste numérotée">1. Liste</button><span class="rich-sep" aria-hidden="true"></span><button type="button" title="Insérer un lien">Lien</button><button type="button" title="Insérer un bouton de téléchargement"> Bouton téléchargement </button><button type="button" title="Importer un fichier vers Supabase Storage et insérer le bouton"${includeBooleanAttr(unref(uploadingFile)) ? " disabled" : ""}>${ssrInterpolate(unref(uploadingFile) ? "Envoi…" : "Importer un fichier")}</button><span class="rich-sep" aria-hidden="true"></span><button type="button" title="Annuler">↶</button><button type="button" title="Rétablir">↷</button><button type="button" title="Effacer la mise en forme">Effacer</button></div><div class="rich-editor" contenteditable="true" role="textbox" aria-multiline="true"${ssrRenderAttr("data-placeholder", __props.placeholder)} style="${ssrRenderStyle({ minHeight: __props.minHeight })}"></div><input type="file" class="hidden" accept=".pdf,.zip,.rar,.7z,.doc,.docx,.odt,.rtf,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp,.gif,.mp3,.m4a,.mp4,.webm,.mov"></div>`);
		};
	}
});
// app/components/RichEditor.vue
var _sfc_setup$1 = RichEditor_vue_vue_type_script_setup_true_lang_default.setup;
RichEditor_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/RichEditor.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var RichEditor_default = Object.assign(RichEditor_vue_vue_type_script_setup_true_lang_default, { __name: "RichEditor" });
// app/pages/admin.vue?vue&type=script&setup=true&lang.ts
var admin_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "admin",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Studio d’écriture" });
		const DOMAINS = [
			"Maths & Sciences",
			"Informatique",
			"Langues",
			"Lettres & Philosophie",
			"Histoire & Société",
			"Économie & Droit",
			"Méthodes & Organisation",
			"Orientation",
			"Autre"
		];
		const LEVELS = [
			"Débutant",
			"Intermédiaire",
			"Avancé",
			"Tous niveaux"
		];
		const ARCHIVE_KINDS = [
			{
				value: "zip",
				label: "Archive ZIP"
			},
			{
				value: "pdf",
				label: "PDF"
			},
			{
				value: "fiche",
				label: "Fiche"
			},
			{
				value: "lien",
				label: "Lien utile"
			}
		];
		const toast = useToast();
		const { user } = useAuth();
		const section = ref("lessons");
		if (useRoute().query.vue === "membres") section.value = "members";
		const { data: storageData } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/storage/status", "$1ylMlg5oGW")), __temp = await __temp, __restore(), __temp);
		const { data: listData, refresh: refreshList } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/lessons", "$90YviYCeOl")), __temp = await __temp, __restore(), __temp);
		const lessons = computed(() => listData.value?.lessons ?? []);
		const lesson = ref(null);
		const selectedId = ref(lessons.value[0]?.id ?? null);
		const loadingLesson = ref(false);
		const busy = ref(false);
		const activeTab = ref("chapters");
		const tabs = computed(() => [
			{
				id: "chapters",
				label: "Chapitres",
				count: lesson.value?.chapters.length ?? 0
			},
			{
				id: "roadmap",
				label: "Feuille de route",
				count: lesson.value?.roadmap.length ?? 0
			},
			{
				id: "docs",
				label: "Documents",
				count: lesson.value?.docs.length ?? 0
			},
			{
				id: "videos",
				label: "Vidéos",
				count: lesson.value?.videos.length ?? 0
			},
			{
				id: "archives",
				label: "Téléchargements",
				count: lesson.value?.archives.length ?? 0
			}
		]);
		const meta = reactive({
			title: "",
			slug: "",
			domain: DOMAINS[0],
			level: LEVELS[0],
			tagline: "",
			description: "",
			duration: ""
		});
		const chapterForm = reactive({
			id: null,
			title: "",
			summary: "",
			content: "",
			durationMin: 10
		});
		const roadmapForm = reactive({
			id: null,
			title: "",
			description: ""
		});
		const docForm = reactive({
			id: null,
			title: "",
			description: "",
			url: "",
			content: ""
		});
		const videoForm = reactive({
			id: null,
			title: "",
			description: "",
			url: "",
			duration: ""
		});
		const archiveForm = reactive({
			id: null,
			title: "",
			description: "",
			url: "",
			kind: "zip",
			sizeLabel: ""
		});
		const deleteTarget = ref(null);
		const deletingItem = ref(false);
		const deleteLessonOpen = ref(false);
		const deletingLesson = ref(false);
		const uploadingArchive = ref(false);
		const createOpen = ref(false);
		const creating = ref(false);
		const newLesson = reactive({
			title: "",
			domain: DOMAINS[0],
			level: LEVELS[0],
			tagline: "",
			description: "",
			duration: ""
		});
		function newChapter() {
			Object.assign(chapterForm, {
				id: null,
				title: "",
				summary: "",
				content: "",
				durationMin: 10
			});
		}
		function newRoadmap() {
			Object.assign(roadmapForm, {
				id: null,
				title: "",
				description: ""
			});
		}
		function newDoc() {
			Object.assign(docForm, {
				id: null,
				title: "",
				description: "",
				url: "",
				content: ""
			});
		}
		function newVideo() {
			Object.assign(videoForm, {
				id: null,
				title: "",
				description: "",
				url: "",
				duration: ""
			});
		}
		function newArchive() {
			Object.assign(archiveForm, {
				id: null,
				title: "",
				description: "",
				url: "",
				kind: "zip",
				sizeLabel: ""
			});
		}
		function resetAllForms() {
			newChapter();
			newRoadmap();
			newDoc();
			newVideo();
			newArchive();
		}
		function fillMeta() {
			if (!lesson.value) return;
			Object.assign(meta, {
				title: lesson.value.title,
				slug: lesson.value.slug ?? "",
				domain: lesson.value.domain,
				level: lesson.value.level,
				tagline: lesson.value.tagline,
				description: lesson.value.description,
				duration: lesson.value.duration
			});
		}
		async function refreshLesson() {
			if (!lesson.value) return;
			const id = lesson.value.id;
			const res = await $fetch$1(`/api/lessons/${id}`);
			lesson.value = res.lesson;
		}
		async function openLesson(id) {
			loadingLesson.value = true;
			try {
				const res = await $fetch$1(`/api/lessons/${id}`);
				resetAllForms();
				lesson.value = res.lesson;
				selectedId.value = id;
				fillMeta();
			} catch (error) {
				toast.error(apiErrorText(error, "Impossible de charger la leçon."));
			} finally {
				loadingLesson.value = false;
			}
		}
		async function afterContentChange() {
			await Promise.all([refreshLesson(), refreshList()]);
		}
		async function confirmDeleteItem() {
			if (!lesson.value || !deleteTarget.value || deletingItem.value) return;
			const target = deleteTarget.value;
			deletingItem.value = true;
			try {
				await $fetch$1(`/api/lessons/${lesson.value.id}/items/${target.kind}/${target.id}`, { method: "DELETE" });
				if (target.kind === "chapters" && chapterForm.id === target.id) newChapter();
				if (target.kind === "roadmap" && roadmapForm.id === target.id) newRoadmap();
				if (target.kind === "docs" && docForm.id === target.id) newDoc();
				if (target.kind === "videos" && videoForm.id === target.id) newVideo();
				if (target.kind === "archives" && archiveForm.id === target.id) newArchive();
				deleteTarget.value = null;
				await afterContentChange();
				toast.success("Élément supprimé.");
			} catch (error) {
				toast.error(apiErrorText(error, "Suppression impossible."));
			} finally {
				deletingItem.value = false;
			}
		}
		async function submitCreate() {
			if (creating.value) return;
			creating.value = true;
			try {
				const res = await $fetch$1("/api/lessons", {
					method: "POST",
					body: { ...newLesson }
				});
				createOpen.value = false;
				await refreshList();
				resetAllForms();
				lesson.value = res.lesson;
				selectedId.value = res.lesson.id;
				fillMeta();
				activeTab.value = "chapters";
				toast.success("Leçon créée. Vous pouvez commencer à écrire.");
			} catch (error) {
				toast.error(apiErrorText(error, "Impossible de créer la leçon."));
			} finally {
				creating.value = false;
			}
		}
		async function confirmDeleteLesson() {
			if (!lesson.value || deletingLesson.value) return;
			deletingLesson.value = true;
			try {
				await $fetch$1(`/api/lessons/${lesson.value.id}`, { method: "DELETE" });
				deleteLessonOpen.value = false;
				lesson.value = null;
				selectedId.value = null;
				await refreshList();
				const next = listData.value?.lessons?.[0];
				if (next) await openLesson(next.id);
				toast.success("Leçon supprimée.");
			} catch (error) {
				toast.error(apiErrorText(error, "Impossible de supprimer la leçon."));
			} finally {
				deletingLesson.value = false;
			}
		}
		function embedUrl(url) {
			try {
				const parsed = new URL(url);
				if (parsed.hostname === "youtu.be") return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
				if (parsed.hostname.endsWith("youtube.com")) {
					const id = parsed.searchParams.get("v");
					if (id) return `https://www.youtube.com/embed/${id}`;
				}
				if (parsed.hostname.endsWith("vimeo.com")) {
					const id = parsed.pathname.split("/").filter(Boolean)[0];
					if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
				}
			} catch {
				return null;
			}
			return null;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="mb-6 flex flex-wrap gap-1 border-b border-base-300"><button type="button" class="${ssrRenderClass([unref(section) === "lessons" ? "text-base-content" : "text-base-content/45 hover:text-base-content", "relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"])}"> Atelier du carnet `);
			if (unref(section) === "lessons") _push(`<span class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true"></span>`);
			else _push(`<!---->`);
			_push(`</button><button type="button" class="${ssrRenderClass([unref(section) === "members" ? "text-base-content" : "text-base-content/45 hover:text-base-content", "relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"])}"> Membres `);
			if (unref(section) === "members") _push(`<span class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true"></span>`);
			else _push(`<!---->`);
			_push(`</button></div>`);
			if (unref(section) === "members") _push(ssrRenderComponent(AdminUsers_default, null, null, _parent));
			else {
				_push(`<!--[--><header class="border-b-2 border-base-content pb-6"><div class="flex flex-wrap items-end justify-between gap-5"><div><p class="eyebrow">Studio d’écriture · accès administrateur</p><h1 class="display mt-2 text-4xl sm:text-5xl">Atelier du carnet</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65"> Rédigez les leçons comme dans un traitement de texte, puis ajoutez vidéos, liens et boutons de téléchargement. Tout ce qui est publié ici apparaît dans le catalogue public. </p></div><button type="button" class="btn btn-neutral gap-2">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "plus",
					size: 16
				}, null, _parent));
				_push(` Nouvelle leçon </button></div><div class="mt-5 flex flex-wrap items-center gap-3"><span class="stamp">${ssrInterpolate(unref(lessons).length)} leçon${ssrInterpolate(unref(lessons).length > 1 ? "s" : "")} au carnet</span><span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">${ssrInterpolate(unref(user)?.pseudo)} · session administrateur </span></div></header><div class="mt-8 grid gap-7 lg:grid-cols-[270px_minmax(0,1fr)]"><aside><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Sommaire</p><span class="mono text-[10px] tracking-[0.12em] text-base-content/35">${ssrInterpolate(unref(lessons).length)}</span></div>`);
				if (!unref(lessons).length) _push(`<div class="mt-4 border border-dashed border-base-300 p-5"><p class="font-display text-lg">Carnet vierge</p><p class="mt-1 text-xs leading-relaxed text-base-content/55"> Aucune leçon pour l’instant. Créez la première pour commencer à écrire. </p><button type="button" class="btn btn-outline btn-sm mt-4">Créer une leçon</button></div>`);
				else {
					_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
					ssrRenderList(unref(lessons), (item, index) => {
						_push(`<li class="border-b border-base-300/70"><button type="button" class="${ssrRenderClass([unref(selectedId) === item.id ? "text-base-content" : "text-base-content/60 hover:text-base-content", "flex w-full items-start gap-3 py-3 text-left transition-colors"])}"><span class="mono mt-0.5 text-[10px] text-base-content/35">${ssrInterpolate(String(index + 1).padStart(2, "0"))}</span><span class="min-w-0 flex-1"><span class="${ssrRenderClass([unref(selectedId) === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span><span class="mono mt-0.5 block truncate text-[9px] uppercase tracking-[0.1em] text-base-content/40">${ssrInterpolate(item.domain)} · ${ssrInterpolate(item.level)}</span><span class="mono mt-1 flex gap-2 text-[9px] text-base-content/40"><span>${ssrInterpolate(item.chapterCount)} ch.</span><span>${ssrInterpolate(item.videoCount)} vid.</span><span>${ssrInterpolate(item.archiveCount)} dl.</span></span></span>`);
						if (unref(selectedId) === item.id) _push(`<span class="mt-1 h-2 w-2 shrink-0 bg-primary" aria-hidden="true"></span>`);
						else _push(`<!---->`);
						_push(`</button></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</aside>`);
				if (unref(lesson)) {
					_push(`<section class="min-w-0"><div class="card-print p-5 sm:p-6"><div class="flex flex-wrap items-start justify-between gap-3 border-b border-base-300 pb-3"><div class="min-w-0"><p class="eyebrow">Fiche de la leçon</p><h2 class="display mt-1 truncate text-2xl">${ssrInterpolate(unref(lesson).title)}</h2></div><button type="button" class="btn btn-ghost btn-xs text-error">`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "trash",
						size: 14
					}, null, _parent));
					_push(` Supprimer la leçon </button></div><form class="mt-5 grid gap-4 sm:grid-cols-2" novalidate><div class="sm:col-span-2"><label for="admin-title" class="label-mono">Titre</label><input id="admin-title"${ssrRenderAttr("value", unref(meta).title)} type="text" maxlength="80" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div class="sm:col-span-2"><label for="admin-slug" class="label-mono">Adresse de la leçon</label><div class="mt-2 flex items-center gap-2"><span class="mono text-xs text-base-content/40">/lecons/</span><input id="admin-slug"${ssrRenderAttr("value", unref(meta).slug)} type="text" maxlength="60" class="field flex-1"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div></div><div><label for="admin-domain" class="label-mono">Domaine</label><select id="admin-domain" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}><!--[-->`);
					ssrRenderList(DOMAINS, (item) => {
						_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(meta).domain) ? ssrLooseContain(unref(meta).domain, item) : ssrLooseEqual(unref(meta).domain, item)) ? " selected" : ""}>${ssrInterpolate(item)}</option>`);
					});
					_push(`<!--]--></select></div><div><label for="admin-level" class="label-mono">Niveau</label><select id="admin-level" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}><!--[-->`);
					ssrRenderList(LEVELS, (item) => {
						_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(meta).level) ? ssrLooseContain(unref(meta).level, item) : ssrLooseEqual(unref(meta).level, item)) ? " selected" : ""}>${ssrInterpolate(item)}</option>`);
					});
					_push(`<!--]--></select></div><div><label for="admin-tagline" class="label-mono">Accroche</label><input id="admin-tagline"${ssrRenderAttr("value", unref(meta).tagline)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div><label for="admin-duration" class="label-mono">Rythme</label><input id="admin-duration"${ssrRenderAttr("value", unref(meta).duration)} type="text" maxlength="40" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div class="sm:col-span-2"><label for="admin-desc" class="label-mono">Description</label><textarea id="admin-desc" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>${ssrInterpolate(unref(meta).description)}</textarea></div><div class="flex justify-end border-t border-base-300 pt-4 sm:col-span-2"><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
					if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
					else _push(`<!---->`);
					_push(` Enregistrer la fiche </button></div></form></div><div class="mt-6 flex flex-wrap items-center gap-1 border-b border-base-300"><!--[-->`);
					ssrRenderList(unref(tabs), (tab) => {
						_push(`<button type="button" class="${ssrRenderClass([unref(activeTab) === tab.id ? "text-base-content" : "text-base-content/45 hover:text-base-content", "relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"])}">${ssrInterpolate(tab.label)} <span class="ml-1 text-base-content/35">${ssrInterpolate(tab.count)}</span>`);
						if (unref(activeTab) === tab.id) _push(`<span class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true"></span>`);
						else _push(`<!---->`);
						_push(`</button>`);
					});
					_push(`<!--]--></div>`);
					if (unref(loadingLesson)) _push(`<p class="mt-6 flex items-center gap-2 text-xs text-base-content/50"><span class="loading loading-spinner loading-xs"></span> Chargement de la leçon… </p>`);
					else {
						_push(`<div class="mt-5">`);
						if (unref(activeTab) === "chapters") {
							_push(`<div class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]"><div><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Chapitres</p><button type="button" class="btn btn-ghost btn-xs gap-1">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 12
							}, null, _parent));
							_push(` Ajouter </button></div>`);
							if (!unref(lesson).chapters.length) _push(`<p class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55"> Aucun chapitre. Écrivez le premier à droite. </p>`);
							else {
								_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
								ssrRenderList(unref(lesson).chapters, (item, index) => {
									_push(`<li class="border-b border-base-300/70"><div class="${ssrRenderClass([unref(chapterForm).id === item.id ? "text-base-content" : "text-base-content/65", "flex items-start gap-2 py-2.5"])}"><button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content"><span class="mono mt-0.5 text-[10px] text-base-content/35">${ssrInterpolate(index + 1)}</span><span class="min-w-0"><span class="${ssrRenderClass([unref(chapterForm).id === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span><span class="mono text-[9px] uppercase tracking-wide text-base-content/40">${ssrInterpolate(item.durationMin)} min</span></span></button><button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error"${ssrRenderAttr("aria-label", `Supprimer ${item.title}`)}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "trash",
										size: 13
									}, null, _parent));
									_push(`</button></div></li>`);
								});
								_push(`<!--]--></ul>`);
							}
							_push(`</div><form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate><div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3"><div><p class="eyebrow">${ssrInterpolate(unref(chapterForm).id ? "Modifier le chapitre" : "Nouveau chapitre")}</p><p class="font-display mt-0.5 text-lg">${ssrInterpolate(unref(chapterForm).title || "Sans titre")}</p></div>`);
							if (unref(chapterForm).id) _push(`<button type="button" class="btn btn-ghost btn-xs">Nouveau chapitre</button>`);
							else _push(`<!---->`);
							_push(`</div><div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]"><div><label for="chapter-title" class="label-mono">Titre du chapitre</label><input id="chapter-title"${ssrRenderAttr("value", unref(chapterForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div><label for="chapter-duration" class="label-mono">Durée (min)</label><input id="chapter-duration"${ssrRenderAttr("value", unref(chapterForm).durationMin)} type="number" min="1" max="300" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div></div><div class="mt-4"><label for="chapter-summary" class="label-mono">Résumé court</label><input id="chapter-summary"${ssrRenderAttr("value", unref(chapterForm).summary)} type="text" maxlength="300" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div class="mt-4"><p class="label-mono">Contenu — traitement de texte</p><div class="mt-2">`);
							_push(ssrRenderComponent(RichEditor_default, {
								modelValue: unref(chapterForm).content,
								"onUpdate:modelValue": ($event) => unref(chapterForm).content = $event,
								placeholder: "Commencez à écrire le chapitre…"
							}, null, _parent));
							_push(`</div></div><div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4"><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>Réinitialiser</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
							if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(`<!---->`);
							_push(` ${ssrInterpolate(unref(chapterForm).id ? "Mettre à jour" : "Ajouter le chapitre")}</button></div></form></div>`);
						} else if (unref(activeTab) === "roadmap") {
							_push(`<div class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]"><div><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Étapes</p><button type="button" class="btn btn-ghost btn-xs gap-1">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 12
							}, null, _parent));
							_push(` Ajouter </button></div>`);
							if (!unref(lesson).roadmap.length) _push(`<p class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55"> Aucune étape. Découpez la progression en étapes simples. </p>`);
							else {
								_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
								ssrRenderList(unref(lesson).roadmap, (item, index) => {
									_push(`<li class="border-b border-base-300/70"><div class="${ssrRenderClass([unref(roadmapForm).id === item.id ? "text-base-content" : "text-base-content/65", "flex items-start gap-2 py-2.5"])}"><button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content"><span class="mono mt-0.5 text-[10px] text-base-content/35">${ssrInterpolate(index + 1)}</span><span class="min-w-0"><span class="${ssrRenderClass([unref(roadmapForm).id === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span>`);
									if (item.description) _push(`<span class="block truncate text-[11px] text-base-content/45">${ssrInterpolate(item.description)}</span>`);
									else _push(`<!---->`);
									_push(`</span></button><button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error"${ssrRenderAttr("aria-label", `Supprimer ${item.title}`)}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "trash",
										size: 13
									}, null, _parent));
									_push(`</button></div></li>`);
								});
								_push(`<!--]--></ul>`);
							}
							_push(`</div><form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate><div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3"><p class="eyebrow">${ssrInterpolate(unref(roadmapForm).id ? "Modifier l’étape" : "Nouvelle étape")}</p>`);
							if (unref(roadmapForm).id) _push(`<button type="button" class="btn btn-ghost btn-xs">Nouvelle étape</button>`);
							else _push(`<!---->`);
							_push(`</div><div class="mt-4"><label for="roadmap-title" class="label-mono">Intitulé de l’étape</label><input id="roadmap-title"${ssrRenderAttr("value", unref(roadmapForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div class="mt-4"><label for="roadmap-desc" class="label-mono">Description</label><textarea id="roadmap-desc" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>${ssrInterpolate(unref(roadmapForm).description)}</textarea></div><div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4"><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>Réinitialiser</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
							if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(`<!---->`);
							_push(` ${ssrInterpolate(unref(roadmapForm).id ? "Mettre à jour" : "Ajouter l’étape")}</button></div></form></div>`);
						} else if (unref(activeTab) === "docs") {
							_push(`<div class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]"><div><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Documents &amp; liens</p><button type="button" class="btn btn-ghost btn-xs gap-1">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 12
							}, null, _parent));
							_push(` Ajouter </button></div>`);
							if (!unref(lesson).docs.length) _push(`<p class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55"> Aucun document. Ajoutez une ressource ou un lien commenté. </p>`);
							else {
								_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
								ssrRenderList(unref(lesson).docs, (item) => {
									_push(`<li class="border-b border-base-300/70"><div class="${ssrRenderClass([unref(docForm).id === item.id ? "text-base-content" : "text-base-content/65", "flex items-start gap-2 py-2.5"])}"><button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content">`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "file",
										size: 13,
										class: "mt-1 shrink-0 text-base-content/40"
									}, null, _parent));
									_push(`<span class="min-w-0"><span class="${ssrRenderClass([unref(docForm).id === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span><span class="mono block truncate text-[9px] text-base-content/40">${ssrInterpolate(item.url)}</span></span></button><button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error"${ssrRenderAttr("aria-label", `Supprimer ${item.title}`)}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "trash",
										size: 13
									}, null, _parent));
									_push(`</button></div></li>`);
								});
								_push(`<!--]--></ul>`);
							}
							_push(`</div><form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate><div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3"><p class="eyebrow">${ssrInterpolate(unref(docForm).id ? "Modifier le document" : "Nouveau document")}</p>`);
							if (unref(docForm).id) _push(`<button type="button" class="btn btn-ghost btn-xs">Nouveau document</button>`);
							else _push(`<!---->`);
							_push(`</div><div class="mt-4 grid gap-4 sm:grid-cols-2"><div><label for="doc-title" class="label-mono">Titre</label><input id="doc-title"${ssrRenderAttr("value", unref(docForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div><label for="doc-url" class="label-mono">Lien (https://… ou /…)</label><input id="doc-url"${ssrRenderAttr("value", unref(docForm).url)} type="text" maxlength="500" class="field mt-2" placeholder="https://…"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div></div><div class="mt-4"><label for="doc-desc" class="label-mono">Description courte</label><input id="doc-desc"${ssrRenderAttr("value", unref(docForm).description)} type="text" maxlength="300" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div class="mt-4"><p class="label-mono">Notes et explications (optionnel)</p><div class="mt-2">`);
							_push(ssrRenderComponent(RichEditor_default, {
								modelValue: unref(docForm).content,
								"onUpdate:modelValue": ($event) => unref(docForm).content = $event,
								placeholder: "Expliquez comment utiliser ce document…",
								"min-height": "200px"
							}, null, _parent));
							_push(`</div></div><div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4"><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>Réinitialiser</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
							if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(`<!---->`);
							_push(` ${ssrInterpolate(unref(docForm).id ? "Mettre à jour" : "Ajouter le document")}</button></div></form></div>`);
						} else if (unref(activeTab) === "videos") {
							_push(`<div class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]"><div><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Vidéos</p><button type="button" class="btn btn-ghost btn-xs gap-1">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 12
							}, null, _parent));
							_push(` Ajouter </button></div>`);
							if (!unref(lesson).videos.length) _push(`<p class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55"> Aucune vidéo. Collez un lien YouTube ou Vimeo. </p>`);
							else {
								_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
								ssrRenderList(unref(lesson).videos, (item) => {
									_push(`<li class="border-b border-base-300/70"><div class="${ssrRenderClass([unref(videoForm).id === item.id ? "text-base-content" : "text-base-content/65", "flex items-start gap-2 py-2.5"])}"><button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content">`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "video",
										size: 13,
										class: "mt-1 shrink-0 text-base-content/40"
									}, null, _parent));
									_push(`<span class="min-w-0"><span class="${ssrRenderClass([unref(videoForm).id === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span><span class="mono block truncate text-[9px] uppercase tracking-wide text-base-content/40">${ssrInterpolate(item.duration || "Vidéo")}</span></span></button><button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error"${ssrRenderAttr("aria-label", `Supprimer ${item.title}`)}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "trash",
										size: 13
									}, null, _parent));
									_push(`</button></div></li>`);
								});
								_push(`<!--]--></ul>`);
							}
							_push(`</div><form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate><div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3"><p class="eyebrow">${ssrInterpolate(unref(videoForm).id ? "Modifier la vidéo" : "Nouvelle vidéo")}</p>`);
							if (unref(videoForm).id) _push(`<button type="button" class="btn btn-ghost btn-xs">Nouvelle vidéo</button>`);
							else _push(`<!---->`);
							_push(`</div><div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]"><div><label for="video-title" class="label-mono">Titre</label><input id="video-title"${ssrRenderAttr("value", unref(videoForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div><label for="video-duration" class="label-mono">Durée</label><input id="video-duration"${ssrRenderAttr("value", unref(videoForm).duration)} type="text" maxlength="30" class="field mt-2" placeholder="12 min"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div></div><div class="mt-4"><label for="video-url" class="label-mono">Lien de la vidéo (YouTube, Vimeo…)</label><input id="video-url"${ssrRenderAttr("value", unref(videoForm).url)} type="text" maxlength="500" class="field mt-2" placeholder="https://www.youtube.com/watch?v=…"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div class="mt-4"><label for="video-desc" class="label-mono">Description</label><textarea id="video-desc" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>${ssrInterpolate(unref(videoForm).description)}</textarea></div>`);
							if (embedUrl(unref(videoForm).url)) _push(`<div class="mt-4 border border-base-300 bg-base-200 p-2"><iframe${ssrRenderAttr("src", embedUrl(unref(videoForm).url) ?? "")} class="aspect-video w-full" title="Aperçu de la vidéo" allowfullscreen></iframe></div>`);
							else _push(`<!---->`);
							_push(`<div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4"><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>Réinitialiser</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
							if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(`<!---->`);
							_push(` ${ssrInterpolate(unref(videoForm).id ? "Mettre à jour" : "Ajouter la vidéo")}</button></div></form></div>`);
						} else {
							_push(`<div class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]"><div><div class="flex items-center justify-between border-b border-base-300 pb-2"><p class="eyebrow">Fichiers &amp; boutons</p><button type="button" class="btn btn-ghost btn-xs gap-1">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 12
							}, null, _parent));
							_push(` Ajouter </button></div>`);
							if (!unref(lesson).archives.length) _push(`<p class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55"> Aucun téléchargement. Ajoutez un fichier ou un lien à télécharger. </p>`);
							else {
								_push(`<ul class="mt-2 flex flex-col"><!--[-->`);
								ssrRenderList(unref(lesson).archives, (item) => {
									_push(`<li class="border-b border-base-300/70"><div class="${ssrRenderClass([unref(archiveForm).id === item.id ? "text-base-content" : "text-base-content/65", "flex items-start gap-2 py-2.5"])}"><button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content">`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "download",
										size: 13,
										class: "mt-1 shrink-0 text-base-content/40"
									}, null, _parent));
									_push(`<span class="min-w-0"><span class="${ssrRenderClass([unref(archiveForm).id === item.id ? "font-semibold" : "", "block truncate text-sm"])}">${ssrInterpolate(item.title)}</span><span class="mono block truncate text-[9px] uppercase tracking-wide text-base-content/40">${ssrInterpolate(item.kind)}`);
									if (item.sizeLabel) _push(`<!--[--> · ${ssrInterpolate(item.sizeLabel)}<!--]-->`);
									else _push(`<!---->`);
									_push(`</span></span></button><button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error"${ssrRenderAttr("aria-label", `Supprimer ${item.title}`)}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "trash",
										size: 13
									}, null, _parent));
									_push(`</button></div></li>`);
								});
								_push(`<!--]--></ul>`);
							}
							_push(`</div><form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate><div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3"><p class="eyebrow">${ssrInterpolate(unref(archiveForm).id ? "Modifier le téléchargement" : "Nouveau téléchargement")}</p>`);
							if (unref(archiveForm).id) _push(`<button type="button" class="btn btn-ghost btn-xs">Nouveau téléchargement</button>`);
							else _push(`<!---->`);
							_push(`</div><div class="mt-4 grid gap-4 sm:grid-cols-2"><div><label for="archive-title" class="label-mono">Titre du bouton / fichier</label><input id="archive-title"${ssrRenderAttr("value", unref(archiveForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required></div><div><label for="archive-url" class="label-mono">Adresse du fichier (https://… ou /…)</label><input id="archive-url"${ssrRenderAttr("value", unref(archiveForm).url)} type="text" maxlength="500" class="field mt-2" placeholder="https://…"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} required><div class="mt-2 flex flex-wrap items-center gap-2"><button type="button" class="btn btn-outline btn-xs gap-1"${includeBooleanAttr(unref(uploadingArchive) || unref(busy)) ? " disabled" : ""}>`);
							if (unref(uploadingArchive)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(ssrRenderComponent(AppIcon_default, {
								name: "upload",
								size: 12
							}, null, _parent));
							_push(` Importer vers Supabase </button><span class="mono text-[9px] uppercase tracking-[0.1em] text-base-content/40">Taille et formats illimités (admin)</span></div>`);
							if (unref(storageData) && !unref(storageData).ok) _push(`<p class="mono mt-1 text-[9px] uppercase tracking-[0.1em] text-error"> Stockage Supabase indisponible (bucket ${ssrInterpolate(unref(storageData).bucket)}) </p>`);
							else _push(`<!---->`);
							_push(`<input type="file" class="hidden"></div><div><label for="archive-kind" class="label-mono">Type</label><select id="archive-kind" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}><!--[-->`);
							ssrRenderList(ARCHIVE_KINDS, (item) => {
								_push(`<option${ssrRenderAttr("value", item.value)}${includeBooleanAttr(Array.isArray(unref(archiveForm).kind) ? ssrLooseContain(unref(archiveForm).kind, item.value) : ssrLooseEqual(unref(archiveForm).kind, item.value)) ? " selected" : ""}>${ssrInterpolate(item.label)}</option>`);
							});
							_push(`<!--]--></select></div><div><label for="archive-size" class="label-mono">Poids / mention</label><input id="archive-size"${ssrRenderAttr("value", unref(archiveForm).sizeLabel)} type="text" maxlength="20" class="field mt-2" placeholder="ex. 1,2 Mo"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}></div><div class="sm:col-span-2"><label for="archive-desc" class="label-mono">Description</label><textarea id="archive-desc" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>${ssrInterpolate(unref(archiveForm).description)}</textarea></div></div><div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4"><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>Réinitialiser</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
							if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
							else _push(`<!---->`);
							_push(` ${ssrInterpolate(unref(archiveForm).id ? "Mettre à jour" : "Ajouter le téléchargement")}</button></div></form></div>`);
						}
						_push(`</div>`);
					}
					_push(`</section>`);
				} else _push(`<section class="border border-dashed border-base-300 p-8 text-center"><p class="eyebrow">Aucune leçon sélectionnée</p><p class="mt-2 font-display text-xl">Choisissez une leçon dans le sommaire ou créez-en une nouvelle.</p><button type="button" class="btn btn-neutral btn-sm mt-4">Nouvelle leçon</button></section>`);
				_push(`</div>`);
				_push(ssrRenderComponent(AppModal_default, {
					open: unref(createOpen),
					title: "Nouvelle leçon",
					"max-width": "max-w-lg",
					onClose: ($event) => createOpen.value = false
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<form class="space-y-4" novalidate${_scopeId}><div${_scopeId}><label for="new-title" class="label-mono"${_scopeId}>Titre</label><input id="new-title"${ssrRenderAttr("value", unref(newLesson).title)} type="text" maxlength="80" class="field mt-2" placeholder="ex. Initiation à la généalogie"${includeBooleanAttr(unref(creating)) ? " disabled" : ""} required${_scopeId}></div><div class="grid gap-4 sm:grid-cols-2"${_scopeId}><div${_scopeId}><label for="new-domain" class="label-mono"${_scopeId}>Domaine</label><select id="new-domain" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}><!--[-->`);
							ssrRenderList(DOMAINS, (item) => {
								_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(newLesson).domain) ? ssrLooseContain(unref(newLesson).domain, item) : ssrLooseEqual(unref(newLesson).domain, item)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(item)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label for="new-level" class="label-mono"${_scopeId}>Niveau</label><select id="new-level" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}><!--[-->`);
							ssrRenderList(LEVELS, (item) => {
								_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(newLesson).level) ? ssrLooseContain(unref(newLesson).level, item) : ssrLooseEqual(unref(newLesson).level, item)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(item)}</option>`);
							});
							_push(`<!--]--></select></div></div><div${_scopeId}><label for="new-tagline" class="label-mono"${_scopeId}>Accroche</label><input id="new-tagline"${ssrRenderAttr("value", unref(newLesson).tagline)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div${_scopeId}><label for="new-desc" class="label-mono"${_scopeId}>Description</label><textarea id="new-desc" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(newLesson).description)}</textarea></div><div${_scopeId}><label for="new-duration" class="label-mono"${_scopeId}>Rythme</label><input id="new-duration"${ssrRenderAttr("value", unref(newLesson).duration)} type="text" maxlength="40" class="field mt-2" placeholder="ex. 4 semaines · 2 h / semaine"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div class="flex justify-end gap-2 border-t border-base-300 pt-4"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>Annuler</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>`);
							if (unref(creating)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
							else _push(`<!---->`);
							_push(` Créer la leçon </button></div></form>`);
						} else return [createVNode("form", {
							class: "space-y-4",
							novalidate: "",
							onSubmit: withModifiers(submitCreate, ["prevent"])
						}, [
							createVNode("div", null, [createVNode("label", {
								for: "new-title",
								class: "label-mono"
							}, "Titre"), withDirectives(createVNode("input", {
								id: "new-title",
								"onUpdate:modelValue": ($event) => unref(newLesson).title = $event,
								type: "text",
								maxlength: "80",
								class: "field mt-2",
								placeholder: "ex. Initiation à la généalogie",
								disabled: unref(creating),
								required: ""
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(newLesson).title]])]),
							createVNode("div", { class: "grid gap-4 sm:grid-cols-2" }, [createVNode("div", null, [createVNode("label", {
								for: "new-domain",
								class: "label-mono"
							}, "Domaine"), withDirectives(createVNode("select", {
								id: "new-domain",
								"onUpdate:modelValue": ($event) => unref(newLesson).domain = $event,
								class: "select mt-2 w-full border-base-300",
								disabled: unref(creating)
							}, [(openBlock(), createBlock(Fragment, null, renderList(DOMAINS, (item) => {
								return createVNode("option", {
									key: item,
									value: item
								}, toDisplayString(item), 9, ["value"]);
							}), 64))], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(newLesson).domain]])]), createVNode("div", null, [createVNode("label", {
								for: "new-level",
								class: "label-mono"
							}, "Niveau"), withDirectives(createVNode("select", {
								id: "new-level",
								"onUpdate:modelValue": ($event) => unref(newLesson).level = $event,
								class: "select mt-2 w-full border-base-300",
								disabled: unref(creating)
							}, [(openBlock(), createBlock(Fragment, null, renderList(LEVELS, (item) => {
								return createVNode("option", {
									key: item,
									value: item
								}, toDisplayString(item), 9, ["value"]);
							}), 64))], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(newLesson).level]])])]),
							createVNode("div", null, [createVNode("label", {
								for: "new-tagline",
								class: "label-mono"
							}, "Accroche"), withDirectives(createVNode("input", {
								id: "new-tagline",
								"onUpdate:modelValue": ($event) => unref(newLesson).tagline = $event,
								type: "text",
								maxlength: "120",
								class: "field mt-2",
								disabled: unref(creating)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(newLesson).tagline]])]),
							createVNode("div", null, [createVNode("label", {
								for: "new-desc",
								class: "label-mono"
							}, "Description"), withDirectives(createVNode("textarea", {
								id: "new-desc",
								"onUpdate:modelValue": ($event) => unref(newLesson).description = $event,
								rows: "3",
								maxlength: "600",
								class: "textarea mt-2 w-full border-base-300",
								disabled: unref(creating)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(newLesson).description]])]),
							createVNode("div", null, [createVNode("label", {
								for: "new-duration",
								class: "label-mono"
							}, "Rythme"), withDirectives(createVNode("input", {
								id: "new-duration",
								"onUpdate:modelValue": ($event) => unref(newLesson).duration = $event,
								type: "text",
								maxlength: "40",
								class: "field mt-2",
								placeholder: "ex. 4 semaines · 2 h / semaine",
								disabled: unref(creating)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(newLesson).duration]])]),
							createVNode("div", { class: "flex justify-end gap-2 border-t border-base-300 pt-4" }, [createVNode("button", {
								type: "button",
								class: "btn btn-ghost btn-sm",
								disabled: unref(creating),
								onClick: ($event) => createOpen.value = false
							}, "Annuler", 8, ["disabled", "onClick"]), createVNode("button", {
								type: "submit",
								class: "btn btn-neutral btn-sm gap-2",
								disabled: unref(creating)
							}, [unref(creating) ? (openBlock(), createBlock("span", {
								key: 0,
								class: "loading loading-spinner loading-xs"
							})) : createCommentVNode("", true), createTextVNode(" Créer la leçon ")], 8, ["disabled"])])
						], 32)];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(ConfirmDialog_default, {
					open: Boolean(unref(deleteTarget)),
					title: "Supprimer cet élément ?",
					message: `« ${unref(deleteTarget)?.title ?? ""} » sera définitivement retiré de la leçon.`,
					"confirm-label": "Supprimer",
					loading: unref(deletingItem),
					onClose: ($event) => deleteTarget.value = null,
					onConfirm: confirmDeleteItem
				}, null, _parent));
				_push(ssrRenderComponent(ConfirmDialog_default, {
					open: unref(deleteLessonOpen),
					title: "Supprimer la leçon ?",
					message: `La leçon « ${unref(lesson)?.title ?? ""} » et tout son contenu (chapitres, vidéos, documents, téléchargements) seront définitivement supprimés.`,
					"confirm-label": "Supprimer la leçon",
					loading: unref(deletingLesson),
					onClose: ($event) => deleteLessonOpen.value = false,
					onConfirm: confirmDeleteLesson
				}, null, _parent));
				_push(`<!--]-->`);
			}
			_push(`</div>`);
		};
	}
});
// app/pages/admin.vue
var _sfc_setup = admin_vue_vue_type_script_setup_true_lang_default.setup;
admin_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = admin_vue_vue_type_script_setup_true_lang_default;

export { admin_default as default };
//# sourceMappingURL=admin-qd0RTPbg.mjs.map
