import { u as useHead, b as useToast, c as useAuth, $ as $fetch$1, A as AppIcon_default, e as ssrRenderList, s as ssrRenderNuxtLink, N as NuxtLink, r as renderList, n as navigateTo } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { c as categoryTone, S as SECTION_CATEGORIES } from './constants-CGqegGtT.mjs';
import { A as AppModal_default, a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { a as formatRelative, U as UserAvatar_default } from './UserAvatar-Kmy5339Z.mjs';
import { R as ResendVerificationButton_default } from './ResendVerificationButton-DljWNJHP.mjs';
import { q as defineComponent, Y as withAsyncContext, Z as watch, v as ssrRenderAttrs, x as ssrInterpolate, u as unref, g as ssrRenderComponent, V as ssrRenderAttr, G as ssrRenderClass, z as withCtx, j as createVNode, a5 as toDisplayString, a6 as openBlock, a7 as createBlock, O as createCommentVNode, H as createTextVNode, _ as includeBooleanAttr, a9 as ssrLooseContain, aa as ssrLooseEqual, ab as withModifiers, ac as withDirectives, ad as vModelText, U as Fragment, ae as vModelSelect, y as computed, E as ref, r as reactive, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/communaute/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Communauté" });
		const toast = useToast();
		const { user, isAdmin } = useAuth();
		const { data, refresh } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/community/sections", "$u5uC_8CHgx")), __temp = await __temp, __restore(), __temp);
		const sections = computed(() => data.value?.sections ?? []);
		const search = ref("");
		const category = ref("Toutes");
		const messageResults = ref([]);
		const searchingMessages = ref(false);
		let searchTimer = null;
		let searchSeq = 0;
		watch(search, (value) => {
			if (searchTimer) clearTimeout(searchTimer);
			const q = value.trim();
			if (q.length < 2) {
				messageResults.value = [];
				searchingMessages.value = false;
				return;
			}
			searchTimer = setTimeout(async () => {
				const seq = ++searchSeq;
				searchingMessages.value = true;
				try {
					const res = await $fetch$1("/api/community/search", { query: { q } });
					if (seq === searchSeq) messageResults.value = res.messages;
				} catch {
					if (seq === searchSeq) messageResults.value = [];
				} finally {
					if (seq === searchSeq) searchingMessages.value = false;
				}
			}, 250);
		});
		const categories = computed(() => ["Toutes", ...Array.from(new Set(sections.value.map((section) => section.category)))]);
		const filtered = computed(() => {
			const query = search.value.trim().toLowerCase();
			return sections.value.filter((section) => {
				if (category.value !== "Toutes" && section.category !== category.value) return false;
				if (!query) return true;
				return [
					section.name,
					section.description,
					section.category,
					section.creatorPseudo ?? "Équipe Roddotxgram"
				].some((value) => value.toLowerCase().includes(query));
			});
		});
		const totalMessages = computed(() => sections.value.reduce((sum, section) => sum + section.messageCount, 0));
		const createOpen = ref(false);
		const creating = ref(false);
		const createError = ref("");
		const form = reactive({
			name: "",
			category: SECTION_CATEGORIES[0] ?? "Général",
			description: ""
		});
		async function createSection() {
			if (creating.value) return;
			createError.value = "";
			if (form.name.trim().length < 3) {
				createError.value = "Le nom de la section doit contenir au moins 3 caractères.";
				return;
			}
			creating.value = true;
			try {
				const res = await $fetch$1("/api/community/sections", {
					method: "POST",
					body: {
						name: form.name.trim(),
						category: form.category,
						description: form.description.trim()
					}
				});
				await refresh();
				createOpen.value = false;
				toast.success("Section créée. Lancez la discussion.");
				await navigateTo(`/communaute/${res.section.id}`);
			} catch (e) {
				createError.value = apiErrorText(e, "Impossible de créer la section.");
			} finally {
				creating.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><div><p class="eyebrow">Entraide publique · ${ssrInterpolate(unref(sections).length)} section${ssrInterpolate(unref(sections).length > 1 ? "s" : "")} · ${ssrInterpolate(unref(totalMessages))} message${ssrInterpolate(unref(totalMessages) > 1 ? "s" : "")}</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Communauté</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60"> Posez vos questions, partagez vos astuces et créez vos propres espaces de discussion pour réviser ensemble. </p></div><button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: unref(user)?.emailVerified || unref(isAdmin) ? "plus" : "lock",
				size: 15
			}, null, _parent));
			_push(` Créer une section </button></div><div class="mt-9 flex flex-col gap-4 border-y border-base-300 py-5 lg:flex-row lg:items-center lg:justify-between"><div class="relative w-full lg:w-80">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "search",
				size: 14,
				class: "pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-base-content/40"
			}, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(search))} type="search" class="field w-full pl-6 text-sm" placeholder="Rechercher une section ou un message…" aria-label="Rechercher une section ou un message"></div><div class="flex flex-wrap gap-1.5"><!--[-->`);
			ssrRenderList(unref(categories), (item) => {
				_push(`<button type="button" class="${ssrRenderClass([unref(category) === item ? "border-base-content bg-base-content text-base-100" : "border-base-300 text-base-content/60 hover:border-base-content/40 hover:text-base-content", "border px-2.5 py-1 text-xs transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(category) === item)}>${ssrInterpolate(item)}</button>`);
			});
			_push(`<!--]--></div></div>`);
			if (unref(search).trim().length >= 2) {
				_push(`<section class="mt-7 border border-base-300"><div class="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3"><p class="eyebrow">Messages trouvés</p>`);
				if (unref(searchingMessages)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
				else _push(`<span class="mono text-[10px] text-base-content/45">${ssrInterpolate(unref(messageResults).length)}</span>`);
				_push(`</div>`);
				if (unref(searchingMessages) && !unref(messageResults).length) _push(`<div class="px-4 py-5 text-sm text-base-content/55"> Recherche dans les discussions… </div>`);
				else if (!unref(messageResults).length) _push(`<div class="px-4 py-5 text-sm text-base-content/55"> Aucun message ne contient « ${ssrInterpolate(unref(search).trim())} ». </div>`);
				else {
					_push(`<ul class="divide-y divide-base-300"><!--[-->`);
					ssrRenderList(unref(messageResults), (message) => {
						_push(`<li>`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: `/communaute/${message.sectionId}`,
							class: "block px-4 py-3.5 transition-colors hover:bg-base-200/50"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									_push(`<div class="flex flex-wrap items-center gap-x-2 gap-y-1"${_scopeId}><span class="text-xs font-semibold"${_scopeId}>${ssrInterpolate(message.pseudo)}</span><span class="text-base-content/25"${_scopeId}>·</span><span class="mono text-[10px] uppercase tracking-[0.1em] text-primary"${_scopeId}>${ssrInterpolate(message.sectionName)}</span><span class="text-base-content/25"${_scopeId}>·</span><span class="mono text-[10px] text-base-content/40"${_scopeId}>${ssrInterpolate(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(message.createdAt))}</span>`);
									if (message.isHelp) _push(`<span class="mono border border-warning/60 px-1.5 py-0.5 text-[9px] uppercase text-warning"${_scopeId}>Aide</span>`);
									else _push(`<!---->`);
									_push(`</div><p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-base-content/70"${_scopeId}>${ssrInterpolate(message.content)}</p>`);
								} else return [createVNode("div", { class: "flex flex-wrap items-center gap-x-2 gap-y-1" }, [
									createVNode("span", { class: "text-xs font-semibold" }, toDisplayString(message.pseudo), 1),
									createVNode("span", { class: "text-base-content/25" }, "·"),
									createVNode("span", { class: "mono text-[10px] uppercase tracking-[0.1em] text-primary" }, toDisplayString(message.sectionName), 1),
									createVNode("span", { class: "text-base-content/25" }, "·"),
									createVNode("span", { class: "mono text-[10px] text-base-content/40" }, toDisplayString(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(message.createdAt)), 1),
									message.isHelp ? (openBlock(), createBlock("span", {
										key: 0,
										class: "mono border border-warning/60 px-1.5 py-0.5 text-[9px] uppercase text-warning"
									}, "Aide")) : createCommentVNode("", true)
								]), createVNode("p", { class: "mt-1.5 line-clamp-2 text-sm leading-relaxed text-base-content/70" }, toDisplayString(message.content), 1)];
							}),
							_: 2
						}, _parent));
						_push(`</li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (unref(filtered).length) {
				_push(`<div class="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3"><!--[-->`);
				ssrRenderList(unref(filtered), (section) => {
					_push(ssrRenderNuxtLink(NuxtLink, {
						key: section.id,
						to: `/communaute/${section.id}`,
						class: "group flex flex-col border border-base-300 bg-base-100 p-5 transition-colors hover:border-base-content/40"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<div class="flex flex-wrap items-center justify-between gap-2"${_scopeId}><span class="${ssrRenderClass([("categoryTone" in _ctx ? _ctx.categoryTone : unref(categoryTone))(section.category), "badge badge-sm border-0 text-[10px] font-semibold uppercase tracking-wider"])}"${_scopeId}>${ssrInterpolate(section.category)}</span>`);
								if (section.createdBy === null) {
									_push(`<span class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45"${_scopeId}>`);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "shield",
										size: 11
									}, null, _parent, _scopeId));
									_push(` Officiel </span>`);
								} else if (section.isOwner) _push(`<span class="mono text-[10px] uppercase tracking-[0.1em] text-primary"${_scopeId}>Votre section</span>`);
								else if (section.canModerate) _push(`<span class="mono text-[10px] uppercase tracking-[0.1em] text-accent"${_scopeId}>Modération</span>`);
								else _push(`<!---->`);
								_push(`</div><h2 class="display mt-3 text-xl leading-snug transition-colors group-hover:text-primary"${_scopeId}>${ssrInterpolate(section.name)}</h2><p class="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-base-content/60"${_scopeId}>${ssrInterpolate(section.description || "Aucune description pour cette section.")}</p><div class="mt-5 flex items-center justify-between gap-3 border-t border-base-300 pt-4"${_scopeId}><span class="inline-flex min-w-0 items-center gap-2 text-xs text-base-content/60"${_scopeId}>`);
								_push(ssrRenderComponent(UserAvatar_default, {
									name: section.creatorPseudo || "Équipe Roddotxgram",
									src: section.creatorAvatarUrl,
									size: "xs"
								}, null, _parent, _scopeId));
								_push(`<span class="truncate"${_scopeId}>${ssrInterpolate(section.creatorPseudo || "Équipe Roddotxgram")}</span></span><span class="mono inline-flex shrink-0 items-center gap-3 text-[10px] uppercase tracking-[0.1em] text-base-content/45"${_scopeId}><span${_scopeId}>${ssrInterpolate(section.messageCount)} msg</span><span${_scopeId}>${ssrInterpolate(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(section.lastMessageAt || section.createdAt))}</span></span></div>`);
							} else return [
								createVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [createVNode("span", { class: ["badge badge-sm border-0 text-[10px] font-semibold uppercase tracking-wider", ("categoryTone" in _ctx ? _ctx.categoryTone : unref(categoryTone))(section.category)] }, toDisplayString(section.category), 3), section.createdBy === null ? (openBlock(), createBlock("span", {
									key: 0,
									class: "mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45"
								}, [createVNode(AppIcon_default, {
									name: "shield",
									size: 11
								}), createTextVNode(" Officiel ")])) : section.isOwner ? (openBlock(), createBlock("span", {
									key: 1,
									class: "mono text-[10px] uppercase tracking-[0.1em] text-primary"
								}, "Votre section")) : section.canModerate ? (openBlock(), createBlock("span", {
									key: 2,
									class: "mono text-[10px] uppercase tracking-[0.1em] text-accent"
								}, "Modération")) : createCommentVNode("", true)]),
								createVNode("h2", { class: "display mt-3 text-xl leading-snug transition-colors group-hover:text-primary" }, toDisplayString(section.name), 1),
								createVNode("p", { class: "mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-base-content/60" }, toDisplayString(section.description || "Aucune description pour cette section."), 1),
								createVNode("div", { class: "mt-5 flex items-center justify-between gap-3 border-t border-base-300 pt-4" }, [createVNode("span", { class: "inline-flex min-w-0 items-center gap-2 text-xs text-base-content/60" }, [createVNode(UserAvatar_default, {
									name: section.creatorPseudo || "Équipe Roddotxgram",
									src: section.creatorAvatarUrl,
									size: "xs"
								}, null, 8, ["name", "src"]), createVNode("span", { class: "truncate" }, toDisplayString(section.creatorPseudo || "Équipe Roddotxgram"), 1)]), createVNode("span", { class: "mono inline-flex shrink-0 items-center gap-3 text-[10px] uppercase tracking-[0.1em] text-base-content/45" }, [createVNode("span", null, toDisplayString(section.messageCount) + " msg", 1), createVNode("span", null, toDisplayString(("formatRelative" in _ctx ? _ctx.formatRelative : unref(formatRelative))(section.lastMessageAt || section.createdAt)), 1)])])
							];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div>`);
			} else {
				_push(`<div class="mt-7 border border-dashed border-base-300 px-6 py-14 text-center"><p class="display text-2xl">${ssrInterpolate(unref(sections).length ? "Aucune section ne correspond à votre recherche" : "Aucune section pour le moment")}</p><p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">${ssrInterpolate(unref(sections).length ? "Essayez un autre mot-clé ou une autre catégorie." : "Créez la première section et invitez la communauté à échanger.")}</p><div class="mt-5 flex flex-wrap justify-center gap-2">`);
				if (unref(sections).length) _push(`<button type="button" class="btn btn-outline btn-sm"> Réinitialiser les filtres </button>`);
				else _push(`<!---->`);
				_push(`<button type="button" class="btn btn-neutral btn-sm gap-2">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: "plus",
					size: 14
				}, null, _parent));
				_push(` Créer une section </button></div></div>`);
			}
			_push(ssrRenderComponent(AppModal_default, {
				open: unref(createOpen),
				title: "Créer une section",
				subtitle: "Un espace public pour échanger, poser des questions et s’entraider.",
				onClose: ($event) => createOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(user) && !unref(user).emailVerified && !unref(isAdmin)) {
							_push(`<div class="space-y-4"${_scopeId}><div class="flex items-start gap-3 border border-warning/50 border-l-2 border-l-warning bg-warning/5 px-4 py-3"${_scopeId}>`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "mail",
								size: 17,
								class: "mt-0.5 shrink-0 text-warning"
							}, null, _parent, _scopeId));
							_push(`<div class="space-y-1 text-sm leading-relaxed text-base-content/75"${_scopeId}><p class="font-medium text-base-content"${_scopeId}>Vérifiez votre adresse e-mail pour créer une section.</p><p class="text-xs text-base-content/60"${_scopeId}> La création de discussions communautaires est réservée aux comptes dont l’adresse e-mail est confirmée. </p></div></div>`);
							_push(ssrRenderComponent(ResendVerificationButton_default, null, null, _parent, _scopeId));
							_push(`</div>`);
						} else {
							_push(`<form class="space-y-5" novalidate${_scopeId}>`);
							if (unref(createError)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"${_scopeId}>${ssrInterpolate(unref(createError))}</div>`);
							else _push(`<!---->`);
							_push(`<div${_scopeId}><label for="section-name" class="label-mono"${_scopeId}>Nom de la section</label><input id="section-name"${ssrRenderAttr("value", unref(form).name)} type="text" maxlength="60" class="field mt-2" placeholder="ex. Révisions d’algèbre ou Python débutant"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div${_scopeId}><label for="section-category" class="label-mono"${_scopeId}>Catégorie</label><select id="section-category" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}><!--[-->`);
							ssrRenderList("SECTION_CATEGORIES" in _ctx ? _ctx.SECTION_CATEGORIES : unref(SECTION_CATEGORIES), (item) => {
								_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(form).category) ? ssrLooseContain(unref(form).category, item) : ssrLooseEqual(unref(form).category, item)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(item)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label for="section-description" class="label-mono"${_scopeId}>Description <span class="normal-case tracking-normal text-base-content/40"${_scopeId}>(optionnel)</span></label><textarea id="section-description" rows="3" maxlength="300" class="textarea mt-2 w-full resize-none border-base-300" placeholder="À quoi sert cette section ? Quelles discussions y sont les bienvenues ?"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(form).description)}</textarea><p class="mt-1.5 text-right text-xs text-base-content/45"${_scopeId}>${ssrInterpolate(unref(form).description.length)} / 300</p></div><div class="flex justify-end gap-2 border-t border-base-300 pt-5"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}> Annuler </button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>`);
							if (unref(creating)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
							else _push(`<!---->`);
							_push(` Créer la section </button></div></form>`);
						}
					} else return [unref(user) && !unref(user).emailVerified && !unref(isAdmin) ? (openBlock(), createBlock("div", {
						key: 0,
						class: "space-y-4"
					}, [createVNode("div", { class: "flex items-start gap-3 border border-warning/50 border-l-2 border-l-warning bg-warning/5 px-4 py-3" }, [createVNode(AppIcon_default, {
						name: "mail",
						size: 17,
						class: "mt-0.5 shrink-0 text-warning"
					}), createVNode("div", { class: "space-y-1 text-sm leading-relaxed text-base-content/75" }, [createVNode("p", { class: "font-medium text-base-content" }, "Vérifiez votre adresse e-mail pour créer une section."), createVNode("p", { class: "text-xs text-base-content/60" }, " La création de discussions communautaires est réservée aux comptes dont l’adresse e-mail est confirmée. ")])]), createVNode(ResendVerificationButton_default)])) : (openBlock(), createBlock("form", {
						key: 1,
						class: "space-y-5",
						novalidate: "",
						onSubmit: withModifiers(createSection, ["prevent"])
					}, [
						unref(createError) ? (openBlock(), createBlock("div", {
							key: 0,
							role: "alert",
							class: "border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"
						}, toDisplayString(unref(createError)), 1)) : createCommentVNode("", true),
						createVNode("div", null, [createVNode("label", {
							for: "section-name",
							class: "label-mono"
						}, "Nom de la section"), withDirectives(createVNode("input", {
							id: "section-name",
							"onUpdate:modelValue": ($event) => unref(form).name = $event,
							type: "text",
							maxlength: "60",
							class: "field mt-2",
							placeholder: "ex. Révisions d’algèbre ou Python débutant",
							disabled: unref(creating)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).name]])]),
						createVNode("div", null, [createVNode("label", {
							for: "section-category",
							class: "label-mono"
						}, "Catégorie"), withDirectives(createVNode("select", {
							id: "section-category",
							"onUpdate:modelValue": ($event) => unref(form).category = $event,
							class: "select mt-2 w-full border-base-300",
							disabled: unref(creating)
						}, [(openBlock(true), createBlock(Fragment, null, renderList("SECTION_CATEGORIES" in _ctx ? _ctx.SECTION_CATEGORIES : unref(SECTION_CATEGORIES), (item) => {
							return openBlock(), createBlock("option", {
								key: item,
								value: item
							}, toDisplayString(item), 9, ["value"]);
						}), 128))], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(form).category]])]),
						createVNode("div", null, [
							createVNode("label", {
								for: "section-description",
								class: "label-mono"
							}, [createTextVNode("Description "), createVNode("span", { class: "normal-case tracking-normal text-base-content/40" }, "(optionnel)")]),
							withDirectives(createVNode("textarea", {
								id: "section-description",
								"onUpdate:modelValue": ($event) => unref(form).description = $event,
								rows: "3",
								maxlength: "300",
								class: "textarea mt-2 w-full resize-none border-base-300",
								placeholder: "À quoi sert cette section ? Quelles discussions y sont les bienvenues ?",
								disabled: unref(creating)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).description]]),
							createVNode("p", { class: "mt-1.5 text-right text-xs text-base-content/45" }, toDisplayString(unref(form).description.length) + " / 300", 1)
						]),
						createVNode("div", { class: "flex justify-end gap-2 border-t border-base-300 pt-5" }, [createVNode("button", {
							type: "button",
							class: "btn btn-ghost btn-sm",
							disabled: unref(creating),
							onClick: ($event) => createOpen.value = false
						}, " Annuler ", 8, ["disabled", "onClick"]), createVNode("button", {
							type: "submit",
							class: "btn btn-neutral btn-sm gap-2",
							disabled: unref(creating)
						}, [unref(creating) ? (openBlock(), createBlock("span", {
							key: 0,
							class: "loading loading-spinner loading-xs"
						})) : createCommentVNode("", true), createTextVNode(" Créer la section ")], 8, ["disabled"])])
					], 32))];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
		};
	}
});
// app/pages/communaute/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/communaute/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var communaute_default = index_vue_vue_type_script_setup_true_lang_default;

export { communaute_default as default };
//# sourceMappingURL=communaute-B-lX90nX.mjs.map
