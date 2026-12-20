import { a as useRoute, c as useAuth, b as useToast, u as useHead, s as ssrRenderNuxtLink, N as NuxtLink, A as AppIcon_default, e as ssrRenderList, $ as $fetch$1 } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { A as AppModal_default, a as apiErrorText } from './AppModal-DNImS5b9.mjs';
import { C as ConfirmDialog_default } from './ConfirmDialog-B6jQeizE.mjs';
import { q as defineComponent, Y as withAsyncContext, y as computed, Z as watch, v as ssrRenderAttrs, u as unref, z as withCtx, H as createTextVNode, g as ssrRenderComponent, j as createVNode, x as ssrInterpolate, _ as includeBooleanAttr, a8 as ssrRenderStyle, G as ssrRenderClass, V as ssrRenderAttr, a9 as ssrLooseContain, aa as ssrLooseEqual, ab as withModifiers, a6 as openBlock, a7 as createBlock, a5 as toDisplayString, O as createCommentVNode, ac as withDirectives, ad as vModelText, U as Fragment, ae as vModelSelect, E as ref, r as reactive, w as mergeProps, W as useSSRContext } from '../_/vue.mjs';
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

// app/components/ProseCarnet.vue?vue&type=script&setup=true&lang.ts
var ProseCarnet_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProseCarnet",
	__ssrInlineRender: true,
	props: {
		content: {},
		compact: { type: Boolean }
	},
	setup(__props) {
		const props = __props;
		const isHtml = computed(() => /<\/?(?:p|div|h[1-6]|ul|ol|li|strong|em|u|s|b|i|blockquote|a|br|hr|code|pre)\b/i.test(props.content || ""));
		function escapeHtml(value) {
			return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
		}
		function inline(value) {
			return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
		}
		const blocks = computed(() => {
			const lines = (props.content || "").replace(/\r\n/g, "\n").split("\n");
			const out = [];
			let paragraph = [];
			let list = [];
			const flushParagraph = () => {
				if (paragraph.length) {
					out.push({
						type: "paragraph",
						text: paragraph.join(" ")
					});
					paragraph = [];
				}
			};
			const flushList = () => {
				if (list.length) {
					out.push({
						type: "list",
						items: list
					});
					list = [];
				}
			};
			for (const raw of lines) {
				const line = raw.trim();
				if (!line) {
					flushParagraph();
					flushList();
					continue;
				}
				if (line.startsWith("## ")) {
					flushParagraph();
					flushList();
					out.push({
						type: "heading",
						text: line.slice(3).trim()
					});
					continue;
				}
				if (line.startsWith("# ")) {
					flushParagraph();
					flushList();
					out.push({
						type: "heading",
						text: line.slice(2).trim()
					});
					continue;
				}
				if (line.startsWith("- ")) {
					flushParagraph();
					list.push(line.slice(2).trim());
					continue;
				}
				flushList();
				paragraph.push(line);
			}
			flushParagraph();
			flushList();
			return out;
		});
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(isHtml)) _push(`<div${ssrRenderAttrs(mergeProps({ class: ["prose-carnet", __props.compact ? "prose-compact" : ""] }, _attrs))}>${__props.content ?? ""}</div>`);
			else {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: ["prose-carnet", __props.compact ? "prose-compact" : ""] }, _attrs))}><!--[-->`);
				ssrRenderList(unref(blocks), (block, i) => {
					_push(`<!--[-->`);
					if (block.type === "heading") _push(`<h3>${ssrInterpolate(block.text)}</h3>`);
					else if (block.type === "paragraph") _push(`<p>${inline(block.text) ?? ""}</p>`);
					else {
						_push(`<ul><!--[-->`);
						ssrRenderList(block.items, (item, j) => {
							_push(`<li>${inline(item) ?? ""}</li>`);
						});
						_push(`<!--]--></ul>`);
					}
					_push(`<!--]-->`);
				});
				_push(`<!--]--></div>`);
			}
		};
	}
});
// app/components/ProseCarnet.vue
var _sfc_setup$1 = ProseCarnet_vue_vue_type_script_setup_true_lang_default.setup;
ProseCarnet_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ProseCarnet.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var ProseCarnet_default = Object.assign(ProseCarnet_vue_vue_type_script_setup_true_lang_default, { __name: "ProseCarnet" });
// app/pages/lecons/[id].vue?vue&type=script&setup=true&lang.ts
var _id__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[id]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		const { user, isAdmin } = useAuth();
		const toast = useToast();
		const { data, error, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch(() => `/api/lessons/${route.params.id}`, "$jALiHqCkWy")), __temp = await __temp, __restore(), __temp);
		const lesson = computed(() => data.value?.lesson ?? null);
		const lessonId = computed(() => lesson.value?.id);
		useHead({ title: computed(() => lesson.value?.title ?? "Leçon") });
		const isOwner = computed(() => isAdmin.value || !!lesson.value?.isCustom && lesson.value?.createdBy === user.value?.id);
		const canContribute = computed(() => !!lesson.value && (isAdmin.value || !lesson.value.isCustom || isOwner.value));
		const enrolled = computed(() => !!lesson.value?.enrolled);
		const tabs = computed(() => {
			const l = lesson.value;
			if (!l) return [];
			return [
				{
					key: "apercu",
					label: "Aperçu",
					count: null
				},
				{
					key: "chapitres",
					label: "Chapitres",
					count: l.chapters.length
				},
				{
					key: "roadmap",
					label: "Feuille de route",
					count: l.roadmap.length
				},
				{
					key: "docs",
					label: "Documentation",
					count: l.docs.length
				},
				{
					key: "videos",
					label: "Vidéos",
					count: l.videos.length
				},
				{
					key: "fiches",
					label: "Fiches",
					count: l.archives.length
				}
			];
		});
		const initialTab = typeof route.query.tab === "string" && [
			"apercu",
			"chapitres",
			"roadmap",
			"docs",
			"videos",
			"fiches"
		].includes(route.query.tab) ? route.query.tab : "apercu";
		const activeTab = ref(initialTab);
		const selectedChapterId = ref(null);
		const selectedChapter = computed(() => {
			const l = lesson.value;
			if (!l) return null;
			return l.chapters.find((c) => c.id === selectedChapterId.value) ?? l.chapters[0] ?? null;
		});
		const selectedChapterIndex = computed(() => {
			const l = lesson.value;
			if (!l || !selectedChapter.value) return -1;
			return l.chapters.findIndex((c) => c.id === selectedChapter.value?.id);
		});
		watch(() => lesson.value?.chapters, (chapters) => {
			if (!chapters || chapters.length === 0) return;
			const fromQuery = Number(route.query.chapter);
			if (selectedChapterId.value && chapters.some((c) => c.id === selectedChapterId.value)) return;
			const queryChapter = chapters.find((c) => c.id === fromQuery);
			selectedChapterId.value = queryChapter?.id ?? chapters[0].id;
		}, { immediate: true });
		const busy = ref(false);
		const confirmOpen = ref(false);
		const confirmState = ref({
			title: "",
			message: "",
			confirmLabel: "Confirmer",
			run: async () => {}
		});
		const addKind = ref(null);
		const addOpen = computed(() => addKind.value !== null);
		const addBusy = ref(false);
		const addError = ref("");
		const addForm = reactive({
			title: "",
			description: "",
			content: "",
			url: "",
			durationMin: 15,
			duration: "",
			kind: "zip",
			sizeLabel: ""
		});
		const addTitle = computed(() => {
			switch (addKind.value) {
				case "chapters": return "Ajouter un chapitre";
				case "roadmap": return "Ajouter une étape";
				case "docs": return "Ajouter une documentation";
				case "videos": return "Ajouter une vidéo";
				case "archives": return "Ajouter une fiche";
				default: return "";
			}
		});
		const addSubtitle = computed(() => {
			switch (addKind.value) {
				case "chapters": return "Le chapitre s’ajoute à la fin de la leçon.";
				case "roadmap": return "L’étape s’ajoute à la fin de la feuille de route.";
				case "docs": return "Une fiche de lecture ou une documentation textuelle pour la leçon.";
				case "videos": return "Un lien vers une vidéo pertinente (YouTube, plateforme, etc.).";
				case "archives": return "Un fichier ou un lien à télécharger (archive ZIP, PDF, fiche).";
				default: return "";
			}
		});
		function closeConfirm() {
			confirmOpen.value = false;
		}
		async function runConfirm() {
			if (busy.value) return;
			await confirmState.value.run();
			confirmOpen.value = false;
		}
		async function submitAdd() {
			if (addBusy.value || !addKind.value || !lesson.value) return;
			addError.value = "";
			if (addForm.title.trim().length < 2) {
				addError.value = "Le titre doit contenir au moins 2 caractères.";
				return;
			}
			if ([
				"docs",
				"videos",
				"archives"
			].includes(addKind.value) && !addForm.url.trim()) {
				addError.value = "Indiquez un lien valide.";
				return;
			}
			addBusy.value = true;
			try {
				await $fetch$1(`/api/lessons/${lessonId.value}/items/${addKind.value}`, {
					method: "POST",
					body: {
						title: addForm.title.trim(),
						description: addForm.description.trim(),
						content: addForm.content,
						url: addForm.url.trim(),
						durationMin: Number(addForm.durationMin),
						duration: addForm.duration.trim(),
						kind: addForm.kind,
						sizeLabel: addForm.sizeLabel.trim()
					}
				});
				addKind.value = null;
				await refresh();
				toast.success("Contenu ajouté à la leçon.");
			} catch (e) {
				addError.value = apiErrorText(e, "Impossible d’ajouter ce contenu.");
			} finally {
				addBusy.value = false;
			}
		}
		function embedUrl(url) {
			try {
				const u = new URL(url);
				if (u.hostname === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
				if (u.hostname.endsWith("youtube.com")) {
					const v = u.searchParams.get("v");
					if (v) return `https://www.youtube.com/embed/${v}`;
					if (u.pathname.startsWith("/embed/")) return url;
				}
				if (u.hostname.endsWith("vimeo.com")) {
					const id = u.pathname.split("/").filter(Boolean)[0];
					if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
				}
			} catch {
				return null;
			}
			return null;
		}
		const openDocId = ref(null);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			if (unref(error)) {
				_push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-6 text-sm text-error"><p class="font-medium">Cette leçon est introuvable ou ne vous est pas accessible.</p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/lecons",
					class: "btn btn-outline btn-sm mt-4"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Retour au catalogue`);
						else return [createTextVNode("Retour au catalogue")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else if (unref(pending) && !unref(lesson)) _push(`<div class="grid animate-pulse gap-4"><div class="h-10 w-1/3 bg-base-200"></div><div class="h-16 w-2/3 bg-base-200"></div><div class="h-32 bg-base-200"></div></div>`);
			else if (unref(lesson)) {
				_push(`<!--[-->`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/lecons",
					class: "mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-base-content/45 transition-colors hover:text-base-content"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-left",
								size: 13
							}, null, _parent, _scopeId));
							_push(` Catalogue `);
						} else return [createVNode(AppIcon_default, {
							name: "arrow-left",
							size: 13
						}), createTextVNode(" Catalogue ")];
					}),
					_: 1
				}, _parent));
				_push(`<header class="mt-5 border-b border-base-300 pb-8"><div class="flex flex-wrap items-center gap-2"><span class="eyebrow">${ssrInterpolate(unref(lesson).domain)}</span><span class="text-base-content/25">·</span><span class="mono text-[10px] uppercase tracking-[0.13em] text-base-content/45">${ssrInterpolate(unref(lesson).level)}</span>`);
				if (unref(lesson).isCustom) _push(`<span class="badge badge-outline">Leçon perso</span>`);
				else _push(`<!---->`);
				if (unref(lesson).enrolled && unref(lesson).progress === 100 && unref(lesson).chapterCount + unref(lesson).roadmapCount > 0) _push(`<span class="badge badge-outline badge-success">Terminée</span>`);
				else _push(`<!---->`);
				_push(`</div><div class="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"><div><h1 class="display text-4xl leading-[1.06] sm:text-5xl">${ssrInterpolate(unref(lesson).title)}</h1>`);
				if (unref(lesson).tagline) _push(`<p class="display-italic mt-4 max-w-2xl text-xl leading-snug text-base-content/60">${ssrInterpolate(unref(lesson).tagline)}</p>`);
				else _push(`<!---->`);
				if (unref(lesson).description) _push(`<p class="mt-4 max-w-2xl text-sm leading-relaxed text-base-content/65">${ssrInterpolate(unref(lesson).description)}</p>`);
				else _push(`<!---->`);
				_push(`<div class="mono mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] uppercase tracking-[0.11em] text-base-content/45"><span>${ssrInterpolate(unref(lesson).chapterCount)} chapitres</span><span>${ssrInterpolate(unref(lesson).roadmapCount)} étapes</span><span>${ssrInterpolate(unref(lesson).docCount)} docs</span><span>${ssrInterpolate(unref(lesson).videoCount)} vidéos</span><span>${ssrInterpolate(unref(lesson).archiveCount)} fiches</span><span>${ssrInterpolate(unref(lesson).duration)}</span>`);
				if (unref(lesson).createdByPseudo) _push(`<span>par ${ssrInterpolate(unref(lesson).createdByPseudo)}</span>`);
				else _push(`<!---->`);
				_push(`</div></div><div class="flex flex-wrap items-center gap-2 lg:justify-end">`);
				if (!unref(enrolled)) {
					_push(`<!--[-->`);
					if (unref(isAdmin)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2 text-error hover:bg-error/10"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "trash",
							size: 14
						}, null, _parent));
						_push(` Supprimer la leçon </button>`);
					} else _push(`<!---->`);
					_push(`<button type="button" class="btn btn-neutral gap-2"${includeBooleanAttr(unref(busy) || unref(lesson).isCustom && !unref(isAdmin)) ? " disabled" : ""}>`);
					if (unref(busy)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
					else _push(ssrRenderComponent(AppIcon_default, {
						name: "plus",
						size: 15
					}, null, _parent));
					_push(` ${ssrInterpolate(unref(lesson).isCustom && !unref(isAdmin) ? "Votre leçon" : "Commencer la leçon")}</button><!--]-->`);
				} else {
					_push(`<button type="button" class="btn btn-outline btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: unref(isOwner) ? "trash" : "x",
						size: 14
					}, null, _parent));
					_push(` ${ssrInterpolate(unref(isOwner) ? "Supprimer la leçon" : "Retirer")}</button>`);
				}
				_push(`</div></div>`);
				if (unref(enrolled)) _push(`<div class="mt-7 grid gap-4 sm:grid-cols-2"><div><div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span>Chapitres lus</span><span>${ssrInterpolate(unref(lesson).chapterDone)} / ${ssrInterpolate(unref(lesson).chapterCount)} · ${ssrInterpolate(unref(lesson).chapterProgress)} %</span></div><div class="mt-1.5 h-1 w-full bg-base-300"><div class="h-full bg-primary transition-all" style="${ssrRenderStyle({ width: `${unref(lesson).chapterProgress}%` })}"></div></div></div><div><div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span>Feuille de route</span><span>${ssrInterpolate(unref(lesson).roadmapDone)} / ${ssrInterpolate(unref(lesson).roadmapCount)} · ${ssrInterpolate(unref(lesson).roadmapProgress)} %</span></div><div class="mt-1.5 h-1 w-full bg-base-300"><div class="h-full bg-accent transition-all" style="${ssrRenderStyle({ width: `${unref(lesson).roadmapProgress}%` })}"></div></div></div></div>`);
				else _push(`<!---->`);
				_push(`</header>`);
				if (!unref(enrolled) && !unref(lesson).isCustom) {
					_push(`<div class="mt-6 flex flex-wrap items-center justify-between gap-3 border border-base-300 bg-base-200/40 px-4 py-3"><p class="text-sm text-base-content/70"> Cette leçon n’est pas encore dans votre parcours. Rejoignez-la pour cocher les chapitres et suivre les étapes. </p><button type="button" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "plus",
						size: 14
					}, null, _parent));
					_push(` Rejoindre la leçon </button></div>`);
				} else _push(`<!---->`);
				_push(`<nav class="mt-8 flex gap-1 overflow-x-auto border-b border-base-300" aria-label="Sections de la leçon"><!--[-->`);
				ssrRenderList(unref(tabs), (tab) => {
					_push(`<button type="button" class="${ssrRenderClass([unref(activeTab) === tab.key ? "border-base-content font-semibold text-base-content" : "border-transparent text-base-content/55 hover:text-base-content", "-mb-px shrink-0 border-b-2 px-3 py-3 text-sm transition-colors sm:px-4"])}"${ssrRenderAttr("aria-current", unref(activeTab) === tab.key ? "page" : void 0)}>${ssrInterpolate(tab.label)} `);
					if (tab.count !== null) _push(`<span class="mono ml-1.5 text-[10px] text-base-content/40">${ssrInterpolate(tab.count)}</span>`);
					else _push(`<!---->`);
					_push(`</button>`);
				});
				_push(`<!--]--></nav>`);
				if (unref(activeTab) === "apercu") {
					_push(`<section class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] lg:gap-14"><div><h2 class="display text-3xl">Ce que vous allez apprendre</h2><p class="mt-4 text-sm leading-relaxed text-base-content/70">${ssrInterpolate(unref(lesson).description || unref(lesson).tagline)}</p><h3 class="eyebrow mt-10">Les chapitres</h3><ol class="mt-4 divide-y divide-base-300 border-y border-base-300"><!--[-->`);
					ssrRenderList(unref(lesson).chapters, (chapter, i) => {
						_push(`<li><button type="button" class="flex w-full items-start gap-4 py-4 text-left transition-colors hover:text-primary"><span class="mono mt-1 w-6 shrink-0 text-xs text-base-content/40">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><span class="min-w-0 flex-1"><span class="block font-medium leading-snug">${ssrInterpolate(chapter.title)}</span>`);
						if (chapter.summary) _push(`<span class="mt-1 block text-sm leading-relaxed text-base-content/60">${ssrInterpolate(chapter.summary)}</span>`);
						else _push(`<!---->`);
						_push(`</span><span class="mono mt-1 shrink-0 text-[10px] uppercase tracking-[0.1em] text-base-content/40">${ssrInterpolate(chapter.durationMin)} min</span></button></li>`);
					});
					_push(`<!--]--></ol></div><aside class="space-y-8"><div class="border border-base-300 p-5"><p class="eyebrow">Commencer</p><p class="display mt-2 text-2xl">${ssrInterpolate(unref(lesson).chapters[0]?.title ?? "Aucun chapitre pour le moment")}</p>`);
					if (unref(lesson).chapters.length) {
						_push(`<button type="button" class="btn btn-neutral btn-sm mt-5 gap-2"> Lire le premier chapitre `);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-right",
							size: 14
						}, null, _parent));
						_push(`</button>`);
					} else _push(`<!---->`);
					_push(`</div><div><p class="eyebrow">Contenu de la leçon</p><ul class="mt-3 space-y-2 text-sm text-base-content/65"><li class="flex justify-between border-b border-base-300 pb-2"><span>Chapitres</span><span class="mono text-xs">${ssrInterpolate(unref(lesson).chapterCount)}</span></li><li class="flex justify-between border-b border-base-300 pb-2"><span>Feuille de route</span><span class="mono text-xs">${ssrInterpolate(unref(lesson).roadmapCount)} étapes</span></li><li class="flex justify-between border-b border-base-300 pb-2"><span>Documentation</span><span class="mono text-xs">${ssrInterpolate(unref(lesson).docCount)} fiches</span></li><li class="flex justify-between border-b border-base-300 pb-2"><span>Vidéos</span><span class="mono text-xs">${ssrInterpolate(unref(lesson).videoCount)}</span></li><li class="flex justify-between"><span>Fiches à télécharger</span><span class="mono text-xs">${ssrInterpolate(unref(lesson).archiveCount)}</span></li></ul></div><p class="border-t border-base-300 pt-4 text-xs leading-relaxed text-base-content/50"> Cette leçon est ouverte à tous les membres. Les leçons que vous créez restent privées et visibles de vous seul. </p></aside></section>`);
				} else _push(`<!---->`);
				if (unref(activeTab) === "chapitres") {
					_push(`<section class="mt-10"><div class="flex flex-wrap items-center justify-between gap-3"><h2 class="display text-3xl">Chapitres</h2>`);
					if (unref(isOwner)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2">`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 14
						}, null, _parent));
						_push(` Ajouter un chapitre </button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
					if (unref(lesson).chapters.length === 0) {
						_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Aucun chapitre pour l’instant.</p><p class="mt-2 text-sm text-base-content/60">${ssrInterpolate(unref(isOwner) ? "Ajoutez un premier chapitre pour donner corps à cette leçon." : "Le créateur n’a pas encore ajouté de chapitre.")}</p>`);
						if (unref(isOwner)) {
							_push(`<button type="button" class="btn btn-neutral btn-sm mt-5 gap-2">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 14
							}, null, _parent));
							_push(` Ajouter un chapitre </button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					} else {
						_push(`<div class="mt-6 grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10"><aside><p class="eyebrow">Sommaire</p><ol class="mt-3 border-t border-base-300"><!--[-->`);
						ssrRenderList(unref(lesson).chapters, (chapter, i) => {
							_push(`<li class="border-b border-base-300"><button type="button" class="${ssrRenderClass([unref(selectedChapter)?.id === chapter.id ? "text-base-content" : "text-base-content/55 hover:text-base-content", "flex w-full items-start gap-3 py-3 text-left transition-colors"])}"><span class="mono mt-0.5 w-5 shrink-0 text-[10px] text-base-content/35">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><span class="${ssrRenderClass([unref(selectedChapter)?.id === chapter.id ? "font-semibold" : "", "min-w-0 flex-1 text-sm leading-snug"])}">${ssrInterpolate(chapter.title)}</span>`);
							if (chapter.done) _push(ssrRenderComponent(AppIcon_default, {
								name: "check",
								size: 13,
								class: "mt-0.5 shrink-0 text-success"
							}, null, _parent));
							else _push(`<!---->`);
							_push(`</button></li>`);
						});
						_push(`<!--]--></ol>`);
						if (!unref(enrolled)) _push(`<p class="mt-4 text-xs leading-relaxed text-base-content/50"> Rejoignez la leçon pour marquer les chapitres comme lus. </p>`);
						else _push(`<!---->`);
						_push(`</aside>`);
						if (unref(selectedChapter)) {
							_push(`<article class="min-w-0"><div class="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 pb-5"><div class="min-w-0"><p class="eyebrow"> Chapitre ${ssrInterpolate(String(unref(selectedChapterIndex) + 1).padStart(2, "0"))} <span class="ml-1 text-base-content/30">·</span><span class="ml-1">${ssrInterpolate(unref(selectedChapter).durationMin)} min</span></p><h3 class="display mt-2 text-3xl leading-tight sm:text-4xl">${ssrInterpolate(unref(selectedChapter).title)}</h3>`);
							if (unref(selectedChapter).summary) _push(`<p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">${ssrInterpolate(unref(selectedChapter).summary)}</p>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (unref(isOwner)) {
								_push(`<button type="button" class="p-1.5 text-base-content/40 transition-colors hover:text-error"${ssrRenderAttr("aria-label", `Supprimer le chapitre ${unref(selectedChapter).title}`)}>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "trash",
									size: 15
								}, null, _parent));
								_push(`</button>`);
							} else _push(`<!---->`);
							_push(`</div><div class="mt-7">`);
							if (unref(selectedChapter).content) _push(ssrRenderComponent(ProseCarnet_default, { content: unref(selectedChapter).content }, null, _parent));
							else _push(`<p class="text-sm italic text-base-content/50">Ce chapitre n’a pas encore de texte.</p>`);
							_push(`</div><div class="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-6"><button type="button" class="btn btn-outline btn-sm gap-2"${includeBooleanAttr(unref(selectedChapterIndex) <= 0) ? " disabled" : ""}>`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-left",
								size: 14
							}, null, _parent));
							_push(` Précédent </button>`);
							if (unref(enrolled) || unref(isAdmin)) {
								_push(`<button type="button" class="${ssrRenderClass([unref(selectedChapter).done ? "btn-outline" : "btn-neutral", "btn btn-sm gap-2"])}">`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: unref(selectedChapter).done ? "x" : "check",
									size: 14
								}, null, _parent));
								_push(` ${ssrInterpolate(unref(selectedChapter).done ? "Marquer comme non lu" : "Marquer comme lu")}</button>`);
							} else _push(`<!---->`);
							_push(`<button type="button" class="btn btn-outline btn-sm gap-2"${includeBooleanAttr(unref(selectedChapterIndex) >= unref(lesson).chapters.length - 1) ? " disabled" : ""}> Suivant `);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 14
							}, null, _parent));
							_push(`</button></div></article>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					}
					_push(`</section>`);
				} else _push(`<!---->`);
				if (unref(activeTab) === "roadmap") {
					_push(`<section class="mt-10"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="display text-3xl">Feuille de route</h2><p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60"> Six étapes pour passer de la lecture à la pratique. Cochez-les au fil des semaines. </p></div>`);
					if (unref(isOwner)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2">`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 14
						}, null, _parent));
						_push(` Ajouter une étape </button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
					if (unref(lesson).roadmap.length === 0) {
						_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Pas encore d’étape.</p>`);
						if (unref(isOwner)) {
							_push(`<button type="button" class="btn btn-neutral btn-sm mt-5 gap-2">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "plus",
								size: 14
							}, null, _parent));
							_push(` Ajouter une étape </button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					} else {
						_push(`<ol class="mt-7 border-t border-base-300"><!--[-->`);
						ssrRenderList(unref(lesson).roadmap, (step, i) => {
							_push(`<li class="flex items-start gap-4 border-b border-base-300 py-5"><button type="button" class="${ssrRenderClass([step.done ? "border-success bg-success text-success-content" : "border-base-300 hover:border-base-content/50", "mt-0.5 grid h-6 w-6 shrink-0 place-items-center border transition-colors"])}"${ssrRenderAttr("aria-label", step.done ? `Marquer « ${step.title} » comme à faire` : `Valider « ${step.title} »`)}${ssrRenderAttr("aria-pressed", step.done)}>`);
							if (step.done) _push(ssrRenderComponent(AppIcon_default, {
								name: "check",
								size: 13
							}, null, _parent));
							else _push(`<!---->`);
							_push(`</button><span class="mono mt-1 w-6 shrink-0 text-xs tracking-widest text-base-content/35">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><div class="min-w-0 flex-1"><p class="${ssrRenderClass([step.done ? "text-base-content/50 line-through decoration-base-content/25" : "", "font-medium leading-snug"])}">${ssrInterpolate(step.title)}</p>`);
							if (step.description) _push(`<p class="mt-1 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(step.description)}</p>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (unref(isOwner)) {
								_push(`<button type="button" class="shrink-0 p-1.5 text-base-content/35 transition-colors hover:text-error"${ssrRenderAttr("aria-label", `Supprimer l’étape ${step.title}`)}>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "trash",
									size: 14
								}, null, _parent));
								_push(`</button>`);
							} else _push(`<!---->`);
							_push(`</li>`);
						});
						_push(`<!--]--></ol>`);
					}
					if (!unref(enrolled) && unref(lesson).roadmap.length) _push(`<p class="mt-4 text-xs text-base-content/50"> Rejoignez la leçon pour cocher les étapes. </p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else _push(`<!---->`);
				if (unref(activeTab) === "docs") {
					_push(`<section class="mt-10"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="display text-3xl">Documentation</h2><p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60"> Des fiches de lecture écrites pour compléter les chapitres et revenir rapidement sur l’essentiel. </p></div>`);
					if (unref(canContribute)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2">`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 14
						}, null, _parent));
						_push(` Ajouter un document </button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
					if (unref(lesson).docs.length === 0) {
						_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Aucune documentation pour l’instant.</p>`);
						if (unref(canContribute)) _push(`<p class="mt-2 text-sm text-base-content/60">Vous pouvez en ajouter une : elle sera visible par tous les membres.</p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else {
						_push(`<div class="mt-7 space-y-4"><!--[-->`);
						ssrRenderList(unref(lesson).docs, (doc, i) => {
							_push(`<article class="border border-base-300"><div class="flex items-start gap-4 p-5"><span class="mono mt-1 w-6 shrink-0 text-[10px] tracking-widest text-base-content/35">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><div class="min-w-0 flex-1"><h3 class="display text-2xl leading-snug">${ssrInterpolate(doc.title)}</h3>`);
							if (doc.description) _push(`<p class="mt-1.5 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(doc.description)}</p>`);
							else _push(`<!---->`);
							_push(`<div class="mt-3 flex flex-wrap items-center gap-4">`);
							if (doc.content) {
								_push(`<button type="button" class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline">`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "book-open",
									size: 13
								}, null, _parent));
								_push(` ${ssrInterpolate(unref(openDocId) === doc.id ? "Masquer" : "Lire le document")}</button>`);
							} else _push(`<!---->`);
							if (doc.url) {
								_push(`<a${ssrRenderAttr("href", doc.url)} target="_blank" rel="noopener noreferrer" class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline">`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "external",
									size: 13
								}, null, _parent));
								_push(` Ouvrir le lien </a>`);
							} else _push(`<!---->`);
							_push(`</div></div>`);
							if (unref(canContribute)) {
								_push(`<button type="button" class="shrink-0 p-1.5 text-base-content/35 transition-colors hover:text-error"${ssrRenderAttr("aria-label", `Supprimer le document ${doc.title}`)}>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "trash",
									size: 14
								}, null, _parent));
								_push(`</button>`);
							} else _push(`<!---->`);
							_push(`</div>`);
							if (unref(openDocId) === doc.id && doc.content) {
								_push(`<div class="border-t border-base-300 bg-base-200/30 px-5 py-6 sm:px-8">`);
								_push(ssrRenderComponent(ProseCarnet_default, {
									content: doc.content,
									compact: ""
								}, null, _parent));
								_push(`</div>`);
							} else _push(`<!---->`);
							_push(`</article>`);
						});
						_push(`<!--]--></div>`);
					}
					_push(`</section>`);
				} else _push(`<!---->`);
				if (unref(activeTab) === "videos") {
					_push(`<section class="mt-10"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="display text-3xl">Vidéos</h2><p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60"> Une sélection courte pour voir la notion expliquée autrement. </p></div>`);
					if (unref(canContribute)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2">`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 14
						}, null, _parent));
						_push(` Ajouter une vidéo </button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
					if (unref(lesson).videos.length === 0) {
						_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Aucune vidéo pour l’instant.</p>`);
						if (unref(canContribute)) _push(`<p class="mt-2 text-sm text-base-content/60">Ajoutez un lien YouTube ou Vimeo pertinent pour la leçon.</p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else {
						_push(`<div class="mt-7 grid gap-6 md:grid-cols-2"><!--[-->`);
						ssrRenderList(unref(lesson).videos, (video) => {
							_push(`<article class="flex flex-col border border-base-300">`);
							if (embedUrl(video.url)) _push(`<div class="aspect-video w-full border-b border-base-300 bg-black"><iframe${ssrRenderAttr("src", embedUrl(video.url))}${ssrRenderAttr("title", video.title)} class="h-full w-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`);
							else _push(`<!---->`);
							_push(`<div class="flex flex-1 flex-col p-5"><div class="flex items-start justify-between gap-3"><h3 class="display text-xl leading-snug">${ssrInterpolate(video.title)}</h3>`);
							if (unref(canContribute)) {
								_push(`<button type="button" class="shrink-0 p-1 text-base-content/35 transition-colors hover:text-error"${ssrRenderAttr("aria-label", `Supprimer la vidéo ${video.title}`)}>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "trash",
									size: 14
								}, null, _parent));
								_push(`</button>`);
							} else _push(`<!---->`);
							_push(`</div>`);
							if (video.description) _push(`<p class="mt-2 flex-1 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(video.description)}</p>`);
							else _push(`<!---->`);
							_push(`<div class="mt-4 flex items-center justify-between gap-3 border-t border-base-300 pt-3"><span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/40">${ssrInterpolate(video.duration || "Vidéo")}</span><a${ssrRenderAttr("href", video.url)} target="_blank" rel="noopener noreferrer" class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "play",
								size: 12
							}, null, _parent));
							_push(` Ouvrir la vidéo </a></div></div></article>`);
						});
						_push(`<!--]--></div>`);
					}
					_push(`</section>`);
				} else _push(`<!---->`);
				if (unref(activeTab) === "fiches") {
					_push(`<section class="mt-10"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="display text-3xl">Fiches à télécharger</h2><p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60"> Archives prêtes à imprimer ou à garder sur l’ordinateur : formulaires, trames, glossaires et aides-mémoire. </p></div>`);
					if (unref(canContribute)) {
						_push(`<button type="button" class="btn btn-outline btn-sm gap-2">`);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 14
						}, null, _parent));
						_push(` Ajouter une fiche </button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
					if (unref(lesson).archives.length === 0) {
						_push(`<div class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Aucune fiche pour l’instant.</p>`);
						if (unref(canContribute)) _push(`<p class="mt-2 text-sm text-base-content/60">Ajoutez un fichier ZIP, un PDF ou un lien utile.</p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else {
						_push(`<div class="mt-7 divide-y divide-base-300 border-y border-base-300"><!--[-->`);
						ssrRenderList(unref(lesson).archives, (archive) => {
							_push(`<div class="flex flex-wrap items-center gap-4 py-5"><span class="grid h-10 w-10 shrink-0 place-items-center border border-base-300 text-primary">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: archive.kind === "pdf" ? "file" : archive.kind === "lien" ? "external" : "download",
								size: 17
							}, null, _parent));
							_push(`</span><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><h3 class="font-medium leading-snug">${ssrInterpolate(archive.title)}</h3><span class="mono border border-base-300 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-base-content/50">${ssrInterpolate(archive.kind)}</span>`);
							if (archive.sizeLabel) _push(`<span class="mono text-[10px] text-base-content/40">${ssrInterpolate(archive.sizeLabel)}</span>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (archive.description) _push(`<p class="mt-1 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(archive.description)}</p>`);
							else _push(`<!---->`);
							_push(`</div><div class="flex shrink-0 items-center gap-3"><a${ssrRenderAttr("href", archive.url)}${ssrRenderAttr("download", archive.kind === "zip" ? "" : void 0)} target="_blank" rel="noopener noreferrer" class="btn btn-neutral btn-sm gap-2">`);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "download",
								size: 14
							}, null, _parent));
							_push(` Télécharger </a>`);
							if (unref(canContribute)) {
								_push(`<button type="button" class="p-1.5 text-base-content/35 transition-colors hover:text-error"${ssrRenderAttr("aria-label", `Supprimer la fiche ${archive.title}`)}>`);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "trash",
									size: 14
								}, null, _parent));
								_push(`</button>`);
							} else _push(`<!---->`);
							_push(`</div></div>`);
						});
						_push(`<!--]--></div>`);
					}
					if (unref(canContribute)) _push(`<p class="mt-5 text-xs leading-relaxed text-base-content/50"> Les leçons officielles sont ouvertes à toutes les contributions des membres (documentation, vidéos, fiches) : ajoutez ce qui vous a servi. </p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(ssrRenderComponent(AppModal_default, {
					open: unref(addOpen),
					title: unref(addTitle),
					subtitle: unref(addSubtitle),
					"max-width": "max-w-xl",
					onClose: ($event) => addKind.value = null
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<form class="space-y-5" novalidate${_scopeId}>`);
							if (unref(addError)) _push(`<div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"${_scopeId}>${ssrInterpolate(unref(addError))}</div>`);
							else _push(`<!---->`);
							_push(`<div${_scopeId}><label for="add-title" class="label-mono"${_scopeId}>Titre</label><input id="add-title"${ssrRenderAttr("value", unref(addForm).title)} type="text" maxlength="120" class="field mt-2"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div><div${_scopeId}><label for="add-desc" class="label-mono"${_scopeId}>${ssrInterpolate(unref(addKind) === "chapters" ? "Résumé" : "Description")}</label><textarea id="add-desc" rows="2" maxlength="300" class="textarea mt-2 w-full border-base-300"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(addForm).description)}</textarea></div>`);
							if (unref(addKind) === "chapters") _push(`<div${_scopeId}><label for="add-content" class="label-mono"${_scopeId}>Contenu du chapitre</label><textarea id="add-content" rows="8" class="textarea mt-2 w-full font-mono text-sm" placeholder="Les paragraphes, les titres avec ## et les listes avec - sont reconnus."${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(addForm).content)}</textarea><p class="mt-1.5 text-xs text-base-content/50"${_scopeId}>Mise en forme simple : paragraphes, titres « ## », listes « - », gras « **texte** ».</p></div>`);
							else _push(`<!---->`);
							if (unref(addKind) === "chapters") _push(`<div${_scopeId}><label for="add-min" class="label-mono"${_scopeId}>Durée de lecture (minutes)</label><input id="add-min"${ssrRenderAttr("value", unref(addForm).durationMin)} type="number" min="1" max="300" class="field mt-2 max-w-[8rem]"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div>`);
							else _push(`<!---->`);
							if (unref(addKind) === "docs") _push(`<!--[--><div${_scopeId}><label for="add-content" class="label-mono"${_scopeId}>Contenu du document (optionnel)</label><textarea id="add-content" rows="6" class="textarea mt-2 w-full font-mono text-sm"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(addForm).content)}</textarea></div><div${_scopeId}><label for="add-url" class="label-mono"${_scopeId}>Lien (optionnel)</label><input id="add-url"${ssrRenderAttr("value", unref(addForm).url)} type="url" class="field mt-2" placeholder="https://… ou /archives/…"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div><!--]-->`);
							else _push(`<!---->`);
							if (unref(addKind) === "videos") _push(`<!--[--><div${_scopeId}><label for="add-url" class="label-mono"${_scopeId}>Lien de la vidéo</label><input id="add-url"${ssrRenderAttr("value", unref(addForm).url)} type="url" class="field mt-2" placeholder="https://www.youtube.com/watch?v=…"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div><div${_scopeId}><label for="add-duration" class="label-mono"${_scopeId}>Durée (optionnel)</label><input id="add-duration"${ssrRenderAttr("value", unref(addForm).duration)} type="text" maxlength="30" class="field mt-2" placeholder="ex. 12 min"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div><!--]-->`);
							else _push(`<!---->`);
							if (unref(addKind) === "archives") _push(`<!--[--><div${_scopeId}><label for="add-url" class="label-mono"${_scopeId}>Lien du fichier</label><input id="add-url"${ssrRenderAttr("value", unref(addForm).url)} type="text" class="field mt-2" placeholder="/archives/ma-fiche.zip ou https://…"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div><div class="grid gap-4 sm:grid-cols-2"${_scopeId}><div${_scopeId}><label for="add-kind" class="label-mono"${_scopeId}>Type</label><select id="add-kind" class="select mt-2 w-full border-base-300"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}><option value="zip"${includeBooleanAttr(Array.isArray(unref(addForm).kind) ? ssrLooseContain(unref(addForm).kind, "zip") : ssrLooseEqual(unref(addForm).kind, "zip")) ? " selected" : ""}${_scopeId}>Archive ZIP</option><option value="pdf"${includeBooleanAttr(Array.isArray(unref(addForm).kind) ? ssrLooseContain(unref(addForm).kind, "pdf") : ssrLooseEqual(unref(addForm).kind, "pdf")) ? " selected" : ""}${_scopeId}>PDF</option><option value="fiche"${includeBooleanAttr(Array.isArray(unref(addForm).kind) ? ssrLooseContain(unref(addForm).kind, "fiche") : ssrLooseEqual(unref(addForm).kind, "fiche")) ? " selected" : ""}${_scopeId}>Fiche</option><option value="lien"${includeBooleanAttr(Array.isArray(unref(addForm).kind) ? ssrLooseContain(unref(addForm).kind, "lien") : ssrLooseEqual(unref(addForm).kind, "lien")) ? " selected" : ""}${_scopeId}>Lien</option></select></div><div${_scopeId}><label for="add-size" class="label-mono"${_scopeId}>Poids affiché (optionnel)</label><input id="add-size"${ssrRenderAttr("value", unref(addForm).sizeLabel)} type="text" maxlength="20" class="field mt-2" placeholder="ex. 3 Ko"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}></div></div><!--]-->`);
							else _push(`<!---->`);
							_push(`<div class="flex justify-end gap-2 border-t border-base-300 pt-5"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}>Annuler</button><button type="submit" class="btn btn-neutral btn-sm gap-2"${includeBooleanAttr(unref(addBusy)) ? " disabled" : ""}${_scopeId}>`);
							if (unref(addBusy)) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
							else _push(`<!---->`);
							_push(` Ajouter </button></div></form>`);
						} else return [createVNode("form", {
							class: "space-y-5",
							novalidate: "",
							onSubmit: withModifiers(submitAdd, ["prevent"])
						}, [
							unref(addError) ? (openBlock(), createBlock("div", {
								key: 0,
								role: "alert",
								class: "border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"
							}, toDisplayString(unref(addError)), 1)) : createCommentVNode("", true),
							createVNode("div", null, [createVNode("label", {
								for: "add-title",
								class: "label-mono"
							}, "Titre"), withDirectives(createVNode("input", {
								id: "add-title",
								"onUpdate:modelValue": ($event) => unref(addForm).title = $event,
								type: "text",
								maxlength: "120",
								class: "field mt-2",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).title]])]),
							createVNode("div", null, [createVNode("label", {
								for: "add-desc",
								class: "label-mono"
							}, toDisplayString(unref(addKind) === "chapters" ? "Résumé" : "Description"), 1), withDirectives(createVNode("textarea", {
								id: "add-desc",
								"onUpdate:modelValue": ($event) => unref(addForm).description = $event,
								rows: "2",
								maxlength: "300",
								class: "textarea mt-2 w-full border-base-300",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).description]])]),
							unref(addKind) === "chapters" ? (openBlock(), createBlock("div", { key: 1 }, [
								createVNode("label", {
									for: "add-content",
									class: "label-mono"
								}, "Contenu du chapitre"),
								withDirectives(createVNode("textarea", {
									id: "add-content",
									"onUpdate:modelValue": ($event) => unref(addForm).content = $event,
									rows: "8",
									class: "textarea mt-2 w-full font-mono text-sm",
									placeholder: "Les paragraphes, les titres avec ## et les listes avec - sont reconnus.",
									disabled: unref(addBusy)
								}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).content]]),
								createVNode("p", { class: "mt-1.5 text-xs text-base-content/50" }, "Mise en forme simple : paragraphes, titres « ## », listes « - », gras « **texte** ».")
							])) : createCommentVNode("", true),
							unref(addKind) === "chapters" ? (openBlock(), createBlock("div", { key: 2 }, [createVNode("label", {
								for: "add-min",
								class: "label-mono"
							}, "Durée de lecture (minutes)"), withDirectives(createVNode("input", {
								id: "add-min",
								"onUpdate:modelValue": ($event) => unref(addForm).durationMin = $event,
								type: "number",
								min: "1",
								max: "300",
								class: "field mt-2 max-w-[8rem]",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[
								vModelText,
								unref(addForm).durationMin,
								void 0,
								{ number: true }
							]])])) : createCommentVNode("", true),
							unref(addKind) === "docs" ? (openBlock(), createBlock(Fragment, { key: 3 }, [createVNode("div", null, [createVNode("label", {
								for: "add-content",
								class: "label-mono"
							}, "Contenu du document (optionnel)"), withDirectives(createVNode("textarea", {
								id: "add-content",
								"onUpdate:modelValue": ($event) => unref(addForm).content = $event,
								rows: "6",
								class: "textarea mt-2 w-full font-mono text-sm",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).content]])]), createVNode("div", null, [createVNode("label", {
								for: "add-url",
								class: "label-mono"
							}, "Lien (optionnel)"), withDirectives(createVNode("input", {
								id: "add-url",
								"onUpdate:modelValue": ($event) => unref(addForm).url = $event,
								type: "url",
								class: "field mt-2",
								placeholder: "https://… ou /archives/…",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).url]])])], 64)) : createCommentVNode("", true),
							unref(addKind) === "videos" ? (openBlock(), createBlock(Fragment, { key: 4 }, [createVNode("div", null, [createVNode("label", {
								for: "add-url",
								class: "label-mono"
							}, "Lien de la vidéo"), withDirectives(createVNode("input", {
								id: "add-url",
								"onUpdate:modelValue": ($event) => unref(addForm).url = $event,
								type: "url",
								class: "field mt-2",
								placeholder: "https://www.youtube.com/watch?v=…",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).url]])]), createVNode("div", null, [createVNode("label", {
								for: "add-duration",
								class: "label-mono"
							}, "Durée (optionnel)"), withDirectives(createVNode("input", {
								id: "add-duration",
								"onUpdate:modelValue": ($event) => unref(addForm).duration = $event,
								type: "text",
								maxlength: "30",
								class: "field mt-2",
								placeholder: "ex. 12 min",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).duration]])])], 64)) : createCommentVNode("", true),
							unref(addKind) === "archives" ? (openBlock(), createBlock(Fragment, { key: 5 }, [createVNode("div", null, [createVNode("label", {
								for: "add-url",
								class: "label-mono"
							}, "Lien du fichier"), withDirectives(createVNode("input", {
								id: "add-url",
								"onUpdate:modelValue": ($event) => unref(addForm).url = $event,
								type: "text",
								class: "field mt-2",
								placeholder: "/archives/ma-fiche.zip ou https://…",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).url]])]), createVNode("div", { class: "grid gap-4 sm:grid-cols-2" }, [createVNode("div", null, [createVNode("label", {
								for: "add-kind",
								class: "label-mono"
							}, "Type"), withDirectives(createVNode("select", {
								id: "add-kind",
								"onUpdate:modelValue": ($event) => unref(addForm).kind = $event,
								class: "select mt-2 w-full border-base-300",
								disabled: unref(addBusy)
							}, [
								createVNode("option", { value: "zip" }, "Archive ZIP"),
								createVNode("option", { value: "pdf" }, "PDF"),
								createVNode("option", { value: "fiche" }, "Fiche"),
								createVNode("option", { value: "lien" }, "Lien")
							], 8, ["onUpdate:modelValue", "disabled"]), [[vModelSelect, unref(addForm).kind]])]), createVNode("div", null, [createVNode("label", {
								for: "add-size",
								class: "label-mono"
							}, "Poids affiché (optionnel)"), withDirectives(createVNode("input", {
								id: "add-size",
								"onUpdate:modelValue": ($event) => unref(addForm).sizeLabel = $event,
								type: "text",
								maxlength: "20",
								class: "field mt-2",
								placeholder: "ex. 3 Ko",
								disabled: unref(addBusy)
							}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelText, unref(addForm).sizeLabel]])])])], 64)) : createCommentVNode("", true),
							createVNode("div", { class: "flex justify-end gap-2 border-t border-base-300 pt-5" }, [createVNode("button", {
								type: "button",
								class: "btn btn-ghost btn-sm",
								disabled: unref(addBusy),
								onClick: ($event) => addKind.value = null
							}, "Annuler", 8, ["disabled", "onClick"]), createVNode("button", {
								type: "submit",
								class: "btn btn-neutral btn-sm gap-2",
								disabled: unref(addBusy)
							}, [unref(addBusy) ? (openBlock(), createBlock("span", {
								key: 0,
								class: "loading loading-spinner loading-xs"
							})) : createCommentVNode("", true), createTextVNode(" Ajouter ")], 8, ["disabled"])])
						], 32)];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(ConfirmDialog_default, {
					open: unref(confirmOpen),
					title: unref(confirmState).title,
					message: unref(confirmState).message,
					"confirm-label": unref(confirmState).confirmLabel,
					loading: unref(busy),
					onClose: closeConfirm,
					onConfirm: runConfirm
				}, null, _parent));
				_push(`<!--]-->`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/lecons/[id].vue
var _sfc_setup = _id__vue_vue_type_script_setup_true_lang_default.setup;
_id__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/lecons/[id].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _id__default = _id__vue_vue_type_script_setup_true_lang_default;

export { _id__default as default };
//# sourceMappingURL=_id_-D2qffct_.mjs.map
