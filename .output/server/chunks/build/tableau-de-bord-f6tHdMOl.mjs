import { u as useHead, c as useAuth, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink, e as ssrRenderList } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { q as defineComponent, Y as withAsyncContext, v as ssrRenderAttrs, x as ssrInterpolate, u as unref, z as withCtx, g as ssrRenderComponent, j as createVNode, H as createTextVNode, a5 as toDisplayString, a8 as ssrRenderStyle, G as ssrRenderClass, V as ssrRenderAttr, y as computed, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/tableau-de-bord.vue?vue&type=script&setup=true&lang.ts
var tableau_de_bord_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "tableau-de-bord",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Tableau de bord" });
		const { user } = useAuth();
		const { data, error, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/dashboard", "$vko-GZBxqF")), __temp = await __temp, __restore(), __temp);
		const today = (/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR", {
			weekday: "long",
			day: "numeric",
			month: "long"
		});
		const greeting = computed(() => {
			const hour = (/* @__PURE__ */ new Date()).getHours();
			return `${hour < 6 ? "Bonne nuit" : hour < 18 ? "Bonjour" : "Bonsoir"}, ${user.value?.pseudo ?? ""}.`;
		});
		const maxWeek = computed(() => Math.max(1, ...data.value?.week.map((d) => d.count) ?? [1]));
		function formatActivityDate(iso) {
			const date = new Date(iso);
			const diff = (/* @__PURE__ */ new Date()).getTime() - date.getTime();
			if (diff < 6e4) return "à l’instant";
			if (diff < 36e5) return `il y a ${Math.floor(diff / 6e4)} min`;
			if (diff < 864e5) return `il y a ${Math.floor(diff / 36e5)} h`;
			if (diff < 6048e5) return `il y a ${Math.floor(diff / 864e5)} j`;
			return date.toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short"
			});
		}
		function formatMinutes(total) {
			if (total < 60) return `${total} min`;
			const h = Math.floor(total / 60);
			const m = total % 60;
			return m ? `${h} h ${m}` : `${h} h`;
		}
		const activityMarks = {
			chapter: "Lu",
			roadmap: "Étape",
			enroll: "Inscrit",
			lesson: "Leçon",
			unenroll: "Retiré"
		};
		const dateLabel = computed(() => today.charAt(0).toUpperCase() + today.slice(1));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><div><p class="eyebrow">Tableau de bord · ${ssrInterpolate(unref(dateLabel))}</p><h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">${ssrInterpolate(unref(greeting))}</h1><p class="mt-3 max-w-xl text-sm leading-relaxed text-base-content/60"> Voici où vous en êtes. Rien à rattraper : il suffit de reprendre au prochain chapitre. </p></div>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/lecons",
				class: "btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(AppIcon_default, {
							name: "plus",
							size: 15
						}, null, _parent, _scopeId));
						_push(` Choisir une leçon `);
					} else return [createVNode(AppIcon_default, {
						name: "plus",
						size: 15
					}), createTextVNode(" Choisir une leçon ")];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
			if (unref(error)) _push(`<div role="alert" class="mt-8 flex items-center justify-between gap-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error"><span>Impossible de charger le tableau de bord.</span><button type="button" class="btn btn-ghost btn-xs">Réessayer</button></div>`);
			else _push(`<!---->`);
			if (unref(data)) {
				_push(`<!--[--><div class="mt-10 grid grid-cols-2 border-l border-t border-base-300 lg:grid-cols-4"><div class="border-b border-r border-base-300 p-5 sm:p-6"><p class="eyebrow">Leçons suivies</p><p class="display mt-3 text-4xl">${ssrInterpolate(unref(data).stats.lessonsEnrolled)}</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">${ssrInterpolate(unref(data).stats.lessonsCompleted)} terminée${ssrInterpolate(unref(data).stats.lessonsCompleted > 1 ? "s" : "")}</p></div><div class="border-b border-r border-base-300 p-5 sm:p-6"><p class="eyebrow">Chapitres lus</p><p class="display mt-3 text-4xl">${ssrInterpolate(unref(data).stats.chapterDone)}<span class="text-xl text-base-content/35"> / ${ssrInterpolate(unref(data).stats.chapterTotal)}</span></p><p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Avancement des lectures</p></div><div class="border-b border-r border-base-300 p-5 sm:p-6"><p class="eyebrow">Étapes faites</p><p class="display mt-3 text-4xl">${ssrInterpolate(unref(data).stats.roadmapDone)}<span class="text-xl text-base-content/35"> / ${ssrInterpolate(unref(data).stats.roadmapTotal)}</span></p><p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Feuilles de route</p></div><div class="border-b border-r border-base-300 p-5 sm:p-6"><p class="eyebrow">Temps de lecture</p><p class="display mt-3 text-4xl">${ssrInterpolate(formatMinutes(unref(data).stats.minutesDone))}</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Chapitres marqués lus</p></div></div><div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12"><section><div class="flex items-baseline justify-between border-b border-base-300 pb-3"><h2 class="display text-2xl">Reprendre</h2><span class="mono text-[10px] uppercase tracking-[0.14em] text-base-content/45">${ssrInterpolate(unref(data).stats.overallProgress)} % global</span></div>`);
				if (unref(data).lessons.length === 0) {
					_push(`<div class="mt-8 border border-dashed border-base-300 px-6 py-12 text-center"><p class="display text-2xl">Votre carnet est encore vierge.</p><p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-base-content/60"> Choisissez une première leçon dans le catalogue : elle apparaîtra ici avec son prochain chapitre. </p>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/lecons",
						class: "btn btn-neutral btn-sm mt-5 gap-2"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(` Parcourir les leçons `);
								_push(ssrRenderComponent(AppIcon_default, {
									name: "arrow-right",
									size: 14
								}, null, _parent, _scopeId));
							} else return [createTextVNode(" Parcourir les leçons "), createVNode(AppIcon_default, {
								name: "arrow-right",
								size: 14
							})];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
				} else {
					_push(`<div class="divide-y divide-base-300"><!--[-->`);
					ssrRenderList(unref(data).lessons, (lesson) => {
						_push(`<article class="py-6"><div class="flex flex-wrap items-start justify-between gap-4"><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><span class="eyebrow">${ssrInterpolate(lesson.domain)}</span><span class="text-base-content/25">·</span><span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">${ssrInterpolate(lesson.level)}</span></div><h3 class="display mt-1.5 text-2xl leading-snug">`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`,
							class: "transition-colors hover:text-primary"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(lesson.title)}`);
								else return [createTextVNode(toDisplayString(lesson.title), 1)];
							}),
							_: 2
						}, _parent));
						_push(`</h3><p class="mt-1.5 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(lesson.tagline)}</p></div>`);
						if (lesson.progress === 100 && lesson.chapterCount + lesson.roadmapCount > 0) _push(`<span class="badge badge-outline badge-success shrink-0"> Terminée </span>`);
						else _push(`<span class="mono shrink-0 text-xs text-base-content/50">${ssrInterpolate(lesson.progress)} %</span>`);
						_push(`</div><div class="mt-5 grid gap-4 sm:grid-cols-2"><div><div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span>Chapitres</span><span>${ssrInterpolate(lesson.chapterDone)} / ${ssrInterpolate(lesson.chapterCount)}</span></div><div class="mt-1.5 h-1 w-full bg-base-300"><div class="h-full bg-primary transition-all" style="${ssrRenderStyle({ width: `${lesson.chapterProgress}%` })}"></div></div></div><div><div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span>Feuille de route</span><span>${ssrInterpolate(lesson.roadmapDone)} / ${ssrInterpolate(lesson.roadmapCount)}</span></div><div class="mt-1.5 h-1 w-full bg-base-300"><div class="h-full bg-accent transition-all" style="${ssrRenderStyle({ width: `${lesson.roadmapProgress}%` })}"></div></div></div></div><div class="mt-4 flex flex-wrap items-center justify-between gap-3">`);
						if (lesson.nextChapter) _push(`<p class="text-xs text-base-content/60"> Prochain chapitre : <span class="text-base-content">${ssrInterpolate(lesson.nextChapter.index)}. ${ssrInterpolate(lesson.nextChapter.title)}</span><span class="text-base-content/40"> · ${ssrInterpolate(lesson.nextChapter.durationMin)} min</span></p>`);
						else if (lesson.roadmapNext) _push(`<p class="text-xs text-base-content/60"> Tous les chapitres lus, prochaine étape de la feuille de route. </p>`);
						else _push(`<p class="text-xs text-base-content/60">Tous les chapitres et toutes les étapes sont validés.</p>`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: lesson.nextChapter ? `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}?chapter=${lesson.nextChapter.id}` : `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`,
							class: "mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									_push(`${ssrInterpolate(lesson.progress === 100 && lesson.nextChapter === null ? "Relire" : "Reprendre")} `);
									_push(ssrRenderComponent(AppIcon_default, {
										name: "arrow-right",
										size: 13
									}, null, _parent, _scopeId));
								} else return [createTextVNode(toDisplayString(lesson.progress === 100 && lesson.nextChapter === null ? "Relire" : "Reprendre") + " ", 1), createVNode(AppIcon_default, {
									name: "arrow-right",
									size: 13
								})];
							}),
							_: 2
						}, _parent));
						_push(`</div></article>`);
					});
					_push(`<!--]--></div>`);
				}
				_push(`</section><aside class="space-y-10"><section><div class="border-b border-base-300 pb-3"><h2 class="display text-2xl">À faire ensuite</h2></div>`);
				if (unref(data).roadmapNext.length === 0) _push(`<div class="py-5 text-sm text-base-content/55"> Aucune étape en attente. Inscrivez-vous à une leçon pour débloquer sa feuille de route. </div>`);
				else {
					_push(`<ol class="divide-y divide-base-300"><!--[-->`);
					ssrRenderList(unref(data).roadmapNext, (step, i) => {
						_push(`<li class="flex gap-4 py-4"><span class="mono text-[10px] tracking-[0.14em] text-base-content/35">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><div class="min-w-0"><p class="text-sm font-medium leading-snug">${ssrInterpolate(step.title)}</p><p class="mt-1 text-xs leading-relaxed text-base-content/55">${ssrInterpolate(step.description)}</p>`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: `/lecons/${step.lessonId}?tab=roadmap`,
							class: "mono mt-2 inline-block text-[10px] uppercase tracking-[0.13em] text-primary hover:underline"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(step.lessonTitle)}`);
								else return [createTextVNode(toDisplayString(step.lessonTitle), 1)];
							}),
							_: 2
						}, _parent));
						_push(`</div></li>`);
					});
					_push(`<!--]--></ol>`);
				}
				_push(`</section><section><div class="flex items-baseline justify-between border-b border-base-300 pb-3"><h2 class="display text-2xl">Cette semaine</h2><span class="mono text-[10px] uppercase tracking-[0.14em] text-base-content/45">Activité</span></div><div class="mt-5 flex h-28 items-end gap-2"><!--[-->`);
				ssrRenderList(unref(data).week, (day) => {
					_push(`<div class="flex h-full flex-1 flex-col items-center justify-end gap-2"><span class="mono text-[10px] text-base-content/45">${ssrInterpolate(day.count || "")}</span><div class="${ssrRenderClass([day.isToday ? "bg-accent" : day.count ? "bg-primary/70" : "bg-base-300/40", "w-full border border-base-300 transition-all"])}" style="${ssrRenderStyle({ height: `${Math.max(4, day.count / unref(maxWeek) * 100)}%` })}"${ssrRenderAttr("title", `${day.label} : ${day.count} activation${day.count > 1 ? "s" : ""}`)}></div><span class="${ssrRenderClass([day.isToday ? "text-base-content" : "text-base-content/40", "mono text-[10px] uppercase tracking-wider"])}">${ssrInterpolate(day.label)}</span></div>`);
				});
				_push(`<!--]--></div><p class="mt-3 text-xs leading-relaxed text-base-content/50"> Chaque chapitre lu ou étape validée allume une barre. Les jours vides font partie du rythme. </p></section><section><div class="border-b border-base-300 pb-3"><h2 class="display text-2xl">Dernières activités</h2></div>`);
				if (unref(data).activity.length) {
					_push(`<ul class="divide-y divide-base-300"><!--[-->`);
					ssrRenderList(unref(data).activity, (item) => {
						_push(`<li class="flex items-start gap-3 py-3.5 text-sm"><span class="mono mt-0.5 shrink-0 border border-base-300 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-base-content/50">${ssrInterpolate(activityMarks[item.kind] ?? "Note")}</span><div class="min-w-0 flex-1"><p class="leading-snug">`);
						if (item.lessonId) _push(ssrRenderNuxtLink(NuxtLink, {
							to: `/lecons/${item.lessonId}`,
							class: "hover:text-primary"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(item.label)}`);
								else return [createTextVNode(toDisplayString(item.label), 1)];
							}),
							_: 2
						}, _parent));
						else _push(`<span>${ssrInterpolate(item.label)}</span>`);
						_push(`</p><p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/40">${ssrInterpolate(formatActivityDate(item.createdAt))}</p></div></li>`);
					});
					_push(`<!--]--></ul>`);
				} else _push(`<p class="py-4 text-sm text-base-content/55">Vos lectures et validations apparaîtront ici.</p>`);
				_push(`</section><section class="border border-base-300 bg-base-200/40 p-5"><p class="eyebrow">Votre espace</p><p class="display mt-2 text-2xl">Votre carnet est privé.</p><p class="mt-2 text-sm leading-relaxed text-base-content/60"> Seuls vous voyez votre progression. Les membres voient votre pseudo et vos messages publics. </p></section></aside></div><!--]-->`);
			} else if (unref(pending)) _push(`<div class="mt-10 grid animate-pulse gap-4"><div class="h-24 bg-base-200"></div><div class="h-64 bg-base-200"></div></div>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/tableau-de-bord.vue
var _sfc_setup = tableau_de_bord_vue_vue_type_script_setup_true_lang_default.setup;
tableau_de_bord_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/tableau-de-bord.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var tableau_de_bord_default = tableau_de_bord_vue_vue_type_script_setup_true_lang_default;

export { tableau_de_bord_default as default };
//# sourceMappingURL=tableau-de-bord-f6tHdMOl.mjs.map
