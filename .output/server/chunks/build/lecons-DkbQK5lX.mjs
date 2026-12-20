import { u as useHead, b as useToast, A as AppIcon_default, e as ssrRenderList, s as ssrRenderNuxtLink, N as NuxtLink, r as renderList, $ as $fetch$1, n as navigateTo } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { A as AppModal_default, a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { q as defineComponent, Y as withAsyncContext, v as ssrRenderAttrs, x as ssrInterpolate, u as unref, g as ssrRenderComponent, G as ssrRenderClass, V as ssrRenderAttr, _ as includeBooleanAttr, a9 as ssrLooseContain, aa as ssrLooseEqual, z as withCtx, H as createTextVNode, a5 as toDisplayString, a8 as ssrRenderStyle, j as createVNode, ab as withModifiers, a6 as openBlock, a7 as createBlock, O as createCommentVNode, ac as withDirectives, ad as vModelText, U as Fragment, ae as vModelSelect, y as computed, E as ref, r as reactive, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/lecons/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Leçons" });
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
		const toast = useToast();
		const { data, error, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/lessons", "$ZmraiTpfDW")), __temp = await __temp, __restore(), __temp);
		const lessons = computed(() => data.value?.lessons ?? []);
		const search = ref("");
		const domain = ref("");
		const level = ref("");
		const filter = ref("all");
		const domainOptions = computed(() => Array.from(new Set(lessons.value.map((l) => l.domain))).sort());
		const filtered = computed(() => {
			const q = search.value.trim().toLowerCase();
			return lessons.value.filter((lesson) => {
				if (filter.value === "enrolled" && !lesson.enrolled) return false;
				if (filter.value === "custom" && !lesson.isCustom) return false;
				if (domain.value && lesson.domain !== domain.value) return false;
				if (level.value && lesson.level !== level.value) return false;
				if (q) {
					if (!`${lesson.title} ${lesson.tagline} ${lesson.description} ${lesson.domain} ${lesson.level}`.toLowerCase().includes(q)) return false;
				}
				return true;
			});
		});
		const enrolledCount = computed(() => lessons.value.filter((l) => l.enrolled).length);
		const customCount = computed(() => lessons.value.filter((l) => l.isCustom).length);
		const createOpen = ref(false);
		const creating = ref(false);
		const createError = ref("");
		const form = reactive({
			title: "",
			domain: "Méthodes & Organisation",
			level: "Tous niveaux",
			tagline: "",
			description: "",
			duration: "Rythme libre"
		});
		async function submitCreate() {
			if (creating.value) return;
			createError.value = "";
			if (form.title.trim().length < 3) {
				createError.value = "Le titre doit contenir au moins 3 caractères.";
				return;
			}
			creating.value = true;
			try {
				const res = await $fetch$1("/api/lessons", {
					method: "POST",
					body: {
						title: form.title.trim(),
						domain: form.domain,
						level: form.level,
						tagline: form.tagline.trim(),
						description: form.description.trim(),
						duration: form.duration.trim()
					}
				});
				createOpen.value = false;
				toast.success("Leçon créée. Ajoutez vos chapitres et votre feuille de route.");
				await navigateTo(`/lecons/${res.lesson.id}`);
			} catch (e) {
				createError.value = apiErrorText(e, "Impossible de créer la leçon.");
			} finally {
				creating.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><div><p class="eyebrow">Catalogue · ${ssrInterpolate(unref(lessons).length)} leçon${ssrInterpolate(unref(lessons).length > 1 ? "s" : "")}</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Les leçons</h1><p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60"> Chaque leçon réunit des chapitres à lire, une feuille de route à suivre, de la documentation, des vidéos et des fiches à télécharger. Inscrivez-vous pour suivre votre progression. </p></div><button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "plus",
				size: 15
			}, null, _parent));
			_push(` Créer une leçon </button></div>`);
			if (unref(error)) _push(`<div role="alert" class="mt-8 flex items-center justify-between gap-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"><span>Impossible de charger les leçons.</span><button type="button" class="btn btn-ghost btn-xs">Réessayer</button></div>`);
			else _push(`<!---->`);
			_push(`<div class="mt-9 flex flex-col gap-4 border-y border-base-300 py-5 lg:flex-row lg:items-center lg:justify-between"><div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filtrer les leçons"><button type="button" class="${ssrRenderClass([unref(filter) === "all" ? "bg-base-content text-base-100" : "text-base-content/60 hover:bg-base-200", "px-3 py-1.5 text-sm transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(filter) === "all")}> Toutes <span class="mono ml-1 text-[10px] opacity-70">${ssrInterpolate(unref(lessons).length)}</span></button><button type="button" class="${ssrRenderClass([unref(filter) === "enrolled" ? "bg-base-content text-base-100" : "text-base-content/60 hover:bg-base-200", "px-3 py-1.5 text-sm transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(filter) === "enrolled")}> En cours <span class="mono ml-1 text-[10px] opacity-70">${ssrInterpolate(unref(enrolledCount))}</span></button><button type="button" class="${ssrRenderClass([unref(filter) === "custom" ? "bg-base-content text-base-100" : "text-base-content/60 hover:bg-base-200", "px-3 py-1.5 text-sm transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(filter) === "custom")}> Créées par moi <span class="mono ml-1 text-[10px] opacity-70">${ssrInterpolate(unref(customCount))}</span></button></div><div class="flex flex-col gap-2 sm:flex-row"><input${ssrRenderAttr("value", unref(search))} type="search" class="field w-full text-sm sm:w-56" placeholder="Rechercher une leçon, un thème…" aria-label="Rechercher une leçon"><select class="select select-sm w-full border-base-300 sm:w-48" aria-label="Filtrer par domaine"><option value=""${includeBooleanAttr(Array.isArray(unref(domain)) ? ssrLooseContain(unref(domain), "") : ssrLooseEqual(unref(domain), "")) ? " selected" : ""}>Tous les domaines</option><!--[-->`);
			ssrRenderList(unref(domainOptions), (item) => {
				_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(domain)) ? ssrLooseContain(unref(domain), item) : ssrLooseEqual(unref(domain), item)) ? " selected" : ""}>${ssrInterpolate(item)}</option>`);
			});
			_push(`<!--]--></select><select class="select select-sm w-full border-base-300 sm:w-40" aria-label="Filtrer par niveau"><option value=""${includeBooleanAttr(Array.isArray(unref(level)) ? ssrLooseContain(unref(level), "") : ssrLooseEqual(unref(level), "")) ? " selected" : ""}>Tous les niveaux</option><!--[-->`);
			ssrRenderList(LEVELS, (item) => {
				_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(level)) ? ssrLooseContain(unref(level), item) : ssrLooseEqual(unref(level), item)) ? " selected" : ""}>${ssrInterpolate(item)}</option>`);
			});
			_push(`<!--]--></select></div></div>`);
			if (unref(pending)) {
				_push(`<div class="mt-8 grid animate-pulse gap-3"><!--[-->`);
				ssrRenderList(4, (i) => {
					_push(`<div class="h-32 bg-base-200"></div>`);
				});
				_push(`<!--]--></div>`);
			} else if (unref(filtered).length === 0) _push(`<div class="mt-10 border border-dashed border-base-300 px-6 py-14 text-center"><p class="display text-2xl">Aucune leçon ne correspond.</p><p class="mt-2 text-sm text-base-content/60">Essayez d’élargir votre recherche ou de retirer un filtre.</p><button type="button" class="btn btn-outline btn-sm mt-5">Effacer les filtres</button></div>`);
			else {
				_push(`<div class="mt-8 grid gap-5 md:grid-cols-2"><!--[-->`);
				ssrRenderList(unref(filtered), (lesson) => {
					_push(`<article class="group relative flex flex-col border border-base-300 bg-base-100 p-6 transition-colors hover:border-base-content/40"><div class="flex items-start justify-between gap-4"><div class="flex flex-wrap items-center gap-2"><span class="eyebrow">${ssrInterpolate(lesson.domain)}</span><span class="text-base-content/25">·</span><span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">${ssrInterpolate(lesson.level)}</span></div>`);
					if (lesson.isCustom) _push(`<span class="badge badge-outline shrink-0">Perso</span>`);
					else if (lesson.progress === 100 && lesson.enrolled && lesson.chapterCount + lesson.roadmapCount > 0) _push(`<span class="badge badge-outline badge-success shrink-0"> Terminée </span>`);
					else _push(`<!---->`);
					_push(`</div><h2 class="display mt-3 text-2xl leading-snug">`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`,
						class: "after:absolute after:inset-0"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(lesson.title)}`);
							else return [createTextVNode(toDisplayString(lesson.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`</h2><p class="relative mt-2 text-sm leading-relaxed text-base-content/65">${ssrInterpolate(lesson.tagline || lesson.description)}</p><div class="mono mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-base-300 pt-4 text-[10px] uppercase tracking-[0.11em] text-base-content/45"><span>${ssrInterpolate(lesson.chapterCount)} chap.</span><span>${ssrInterpolate(lesson.roadmapCount)} étapes</span><span>${ssrInterpolate(lesson.docCount)} docs</span><span>${ssrInterpolate(lesson.videoCount)} vidéos</span><span>${ssrInterpolate(lesson.archiveCount)} fiches</span><span>${ssrInterpolate(lesson.duration)}</span></div><div class="mt-5 flex items-center justify-between gap-4">`);
					if (lesson.enrolled) _push(`<div class="min-w-0 flex-1"><div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span>Progression</span><span>${ssrInterpolate(lesson.progress)} %</span></div><div class="mt-1.5 h-1 w-full bg-base-300"><div class="h-full bg-primary transition-all" style="${ssrRenderStyle({ width: `${lesson.progress}%` })}"></div></div></div>`);
					else _push(`<span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">${ssrInterpolate(lesson.createdByPseudo && lesson.isCustom ? `Par ${lesson.createdByPseudo}` : "Non inscrite")}</span>`);
					_push(`<span class="mono relative z-10 inline-flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary">${ssrInterpolate(lesson.enrolled ? "Ouvrir" : "Découvrir")} `);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "arrow-right",
						size: 13
					}, null, _parent));
					_push(`</span></div></article>`);
				});
				_push(`<!--]--></div>`);
			}
			_push(ssrRenderComponent(AppModal_default, {
				open: unref(createOpen),
				title: "Créer une leçon",
				subtitle: "Votre leçon reste privée jusqu’à ce que vous choisissiez de la partager plus tard.",
				"max-width": "max-w-xl",
				onClose: ($event) => createOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<form class="space-y-5" novalidate${_scopeId}>`);
						if (unref(createError)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"${_scopeId}>${ssrInterpolate(unref(createError))}</div>`);
						else _push(`<!---->`);
						_push(`<div${_scopeId}><label for="lesson-title" class="label-mono"${_scopeId}>Titre</label><input id="lesson-title"${ssrRenderAttr("value", unref(form).title)} type="text" maxlength="80" class="field mt-2" placeholder="ex. Initiation à la généalogie"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div class="grid gap-4 sm:grid-cols-2"${_scopeId}><div${_scopeId}><label for="lesson-domain" class="label-mono"${_scopeId}>Domaine</label><select id="lesson-domain" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}><!--[-->`);
						ssrRenderList(DOMAINS, (item) => {
							_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(form).domain) ? ssrLooseContain(unref(form).domain, item) : ssrLooseEqual(unref(form).domain, item)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(item)}</option>`);
						});
						_push(`<!--]--></select></div><div${_scopeId}><label for="lesson-level" class="label-mono"${_scopeId}>Niveau</label><select id="lesson-level" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}><!--[-->`);
						ssrRenderList(LEVELS, (item) => {
							_push(`<option${ssrRenderAttr("value", item)}${includeBooleanAttr(Array.isArray(unref(form).level) ? ssrLooseContain(unref(form).level, item) : ssrLooseEqual(unref(form).level, item)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(item)}</option>`);
						});
						_push(`<!--]--></select></div></div><div${_scopeId}><label for="lesson-tagline" class="label-mono"${_scopeId}>Accroche</label><input id="lesson-tagline"${ssrRenderAttr("value", unref(form).tagline)} type="text" maxlength="120" class="field mt-2" placeholder="Une phrase qui résume la leçon"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div${_scopeId}><label for="lesson-desc" class="label-mono"${_scopeId}>Description</label><textarea id="lesson-desc" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300" placeholder="À qui s’adresse cette leçon, ce que l’on saura faire à la fin…"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(form).description)}</textarea></div><div${_scopeId}><label for="lesson-duration" class="label-mono"${_scopeId}>Rythme</label><input id="lesson-duration"${ssrRenderAttr("value", unref(form).duration)} type="text" maxlength="40" class="field mt-2" placeholder="ex. 4 semaines · 2 h / semaine"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}></div><div class="flex justify-end gap-2 border-t border-base-300 pt-5"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>Annuler</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(creating)) ? " disabled" : ""}${_scopeId}>`);
						if (unref(creating)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
						else _push(`<!---->`);
						_push(` Créer la leçon </button></div></form>`);
					} else return [createVNode("form", {
						class: "space-y-5",
						novalidate: "",
						onSubmit: withModifiers(submitCreate, ["prevent"])
					}, [
						unref(createError) ? (openBlock(), createBlock("div", {
							key: 0,
							role: "alert",
							class: "border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"
						}, toDisplayString(unref(createError)), 1)) : createCommentVNode("", true),
						createVNode("div", null, [createVNode("label", {
							for: "lesson-title",
							class: "label-mono"
						}, "Titre"), withDirectives(createVNode("input", {
							id: "lesson-title",
							"onUpdate:modelValue": ($event) => unref(form).title = $event,
							type: "text",
							maxlength: "80",
							class: "field mt-2",
							placeholder: "ex. Initiation à la généalogie",
							disabled: unref(creating)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).title]])]),
						createVNode("div", { class: "grid gap-4 sm:grid-cols-2" }, [createVNode("div", null, [createVNode("label", {
							for: "lesson-domain",
							class: "label-mono"
						}, "Domaine"), withDirectives(createVNode("select", {
							id: "lesson-domain",
							"onUpdate:modelValue": ($event) => unref(form).domain = $event,
							class: "select mt-2 w-full border-base-300",
							disabled: unref(creating)
						}, [(openBlock(), createBlock(Fragment, null, renderList(DOMAINS, (item) => {
							return createVNode("option", {
								key: item,
								value: item
							}, toDisplayString(item), 9, ["value"]);
						}), 64))], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(form).domain]])]), createVNode("div", null, [createVNode("label", {
							for: "lesson-level",
							class: "label-mono"
						}, "Niveau"), withDirectives(createVNode("select", {
							id: "lesson-level",
							"onUpdate:modelValue": ($event) => unref(form).level = $event,
							class: "select mt-2 w-full border-base-300",
							disabled: unref(creating)
						}, [(openBlock(), createBlock(Fragment, null, renderList(LEVELS, (item) => {
							return createVNode("option", {
								key: item,
								value: item
							}, toDisplayString(item), 9, ["value"]);
						}), 64))], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(form).level]])])]),
						createVNode("div", null, [createVNode("label", {
							for: "lesson-tagline",
							class: "label-mono"
						}, "Accroche"), withDirectives(createVNode("input", {
							id: "lesson-tagline",
							"onUpdate:modelValue": ($event) => unref(form).tagline = $event,
							type: "text",
							maxlength: "120",
							class: "field mt-2",
							placeholder: "Une phrase qui résume la leçon",
							disabled: unref(creating)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).tagline]])]),
						createVNode("div", null, [createVNode("label", {
							for: "lesson-desc",
							class: "label-mono"
						}, "Description"), withDirectives(createVNode("textarea", {
							id: "lesson-desc",
							"onUpdate:modelValue": ($event) => unref(form).description = $event,
							rows: "3",
							maxlength: "600",
							class: "textarea mt-2 w-full border-base-300",
							placeholder: "À qui s’adresse cette leçon, ce que l’on saura faire à la fin…",
							disabled: unref(creating)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).description]])]),
						createVNode("div", null, [createVNode("label", {
							for: "lesson-duration",
							class: "label-mono"
						}, "Rythme"), withDirectives(createVNode("input", {
							id: "lesson-duration",
							"onUpdate:modelValue": ($event) => unref(form).duration = $event,
							type: "text",
							maxlength: "40",
							class: "field mt-2",
							placeholder: "ex. 4 semaines · 2 h / semaine",
							disabled: unref(creating)
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(form).duration]])]),
						createVNode("div", { class: "flex justify-end gap-2 border-t border-base-300 pt-5" }, [createVNode("button", {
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
			_push(`</div>`);
		};
	}
});
// app/pages/lecons/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/lecons/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var lecons_default = index_vue_vue_type_script_setup_true_lang_default;

export { lecons_default as default };
//# sourceMappingURL=lecons-DkbQK5lX.mjs.map
