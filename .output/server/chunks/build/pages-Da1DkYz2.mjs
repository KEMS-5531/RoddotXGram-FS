import { u as useHead, c as useAuth, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink, e as ssrRenderList } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DBlvR-rA.mjs';
import { q as defineComponent, Y as withAsyncContext, v as ssrRenderAttrs, u as unref, z as withCtx, g as ssrRenderComponent, H as createTextVNode, j as createVNode, x as ssrInterpolate, y as computed, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		useHead({ title: "Plateforme d’études généraliste" });
		const { user } = useAuth();
		const { data: statsData } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/stats", "$QD8d9NkvSp")), __temp = await __temp, __restore(), __temp);
		const stats = computed(() => statsData.value ?? {
			lessons: 0,
			chapters: 0,
			docs: 0,
			videos: 0,
			archives: 0,
			members: 0,
			sections: 0
		});
		const principles = [
			{
				num: "01",
				title: "Lire",
				text: "Des chapitres courts, écrits pour être compris une fois, puis relus en dix minutes. Chaque leçon commence par une question simple et finit par ce que vous devez savoir faire."
			},
			{
				num: "02",
				title: "Faire",
				text: "Une feuille de route par leçon : six étapes concrètes, à cocher au fil des semaines. Le tableau de bord montre où vous en êtes, sans classement ni compteur de flamme."
			},
			{
				num: "03",
				title: "Revenir",
				text: "Répétition espacée, fiches de rappel, documentation et archives à télécharger. Des vidéos choisies et des fiches à imprimer pour revenir sur ce qui n’est pas encore acquis."
			}
		];
		const subjects = [
			{
				name: "Informatique & Numérique",
				detail: "Python, web, algorithmique, réseaux, Linux"
			},
			{
				name: "Mathématiques",
				detail: "Fondations, algèbre, analyse, logique"
			},
			{
				name: "Sciences & Ingénierie",
				detail: "Physique-chimie, biologie, électronique"
			},
			{
				name: "Langues",
				detail: "Anglais, espagnol, expression écrite"
			},
			{
				name: "Lettres & Philosophie",
				detail: "Dissertation, notions, lecture"
			},
			{
				name: "Histoire & Société",
				detail: "Repères, géopolitique, citoyenneté"
			},
			{
				name: "Économie & Droit",
				detail: "Mécanismes, droit, gestion"
			},
			{
				name: "Méthodes & Organisation",
				detail: "Réviser, planifier, mémoriser"
			},
			{
				name: "Orientation & Métiers",
				detail: "Choisir sa voie, numérique, candidater"
			}
		];
		const features = [
			{
				icon: "book-open",
				title: "Leçons structurées",
				text: "Chapitres, feuille de route, documentation, vidéos et fiches à télécharger réunis dans un même carnet."
			},
			{
				icon: "dashboard",
				title: "Progression lisible",
				text: "Chapitres, étapes et minutes travaillées réunis sur un seul tableau de bord, à votre rythme."
			},
			{
				icon: "users",
				title: "Entraide publique",
				text: "Des sections par thème pour poser une question, partager une astuce ou ouvrir un espace d’étude."
			},
			{
				icon: "message",
				title: "Messages privés",
				text: "Écrire à un autre membre sans quitter son carnet, avec une boîte de réception simple et directe."
			}
		];
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><section class="border-b border-base-300"><div class="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:pb-24 lg:pt-20"><div><p class="eyebrow">Roddotxgram — plateforme d’études généraliste</p><h1 class="display mt-6 text-[2.3rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem]"> Tous les sujets.<br> Une méthode claire pour <span class="display-italic text-primary">progresser</span>. </h1><p class="mt-7 max-w-xl text-base leading-relaxed text-base-content/70 sm:text-lg"> Un carnet d’étude pour apprendre sans bruit, quel que soit votre parcours : sciences, langues, lettres, économie, méthodes… avec une orientation particulière vers l’informatique et le numérique. </p><div class="mt-9 flex flex-wrap items-center gap-3">`);
			if (unref(user)) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/tableau-de-bord",
				class: "btn btn-neutral btn-lg gap-2"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Ouvrir mon carnet `);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-right",
							size: 17
						}, null, _parent, _scopeId));
					} else return [createTextVNode(" Ouvrir mon carnet "), createVNode(AppIcon_default, {
						name: "arrow-right",
						size: 17
					})];
				}),
				_: 1
			}, _parent));
			else {
				_push(`<!--[-->`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/register",
					class: "btn btn-neutral btn-lg gap-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(` Ouvrir un carnet `);
							_push(ssrRenderComponent(AppIcon_default, {
								name: "arrow-right",
								size: 17
							}, null, _parent, _scopeId));
						} else return [createTextVNode(" Ouvrir un carnet "), createVNode(AppIcon_default, {
							name: "arrow-right",
							size: 17
						})];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/login",
					class: "btn btn-outline btn-lg"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`J’ai déjà un compte`);
						else return [createTextVNode("J’ai déjà un compte")];
					}),
					_: 1
				}, _parent));
				_push(`<!--]-->`);
			}
			_push(`</div><p class="mono mt-7 text-[10px] uppercase tracking-[0.16em] text-base-content/40"> Gratuit · Sans publicité · Sans classement </p></div><div class="relative"><div class="card-print paper-lines"><div class="flex items-center justify-between border-b border-base-content/20 px-5 py-3 sm:px-7"><span class="mono text-[10px] uppercase tracking-[0.16em] text-base-content/50">Carnet vierge · première page</span><span class="badge badge-outline">À écrire</span></div><div class="border-l-2 border-primary/70 px-5 py-5 sm:px-7"><p class="display mt-1 text-2xl leading-tight sm:text-3xl">Votre premier chapitre</p><p class="mt-3 text-sm leading-relaxed text-base-content/65"> Une leçon, quelques chapitres, une fiche à garder : le carnet attend vos mots. Le reste se remplit à votre rythme. </p><ul class="mt-6 border border-base-content/20 bg-base-100/70"><li class="mono flex items-center justify-between gap-3 border-b border-base-content/15 px-3 py-2.5 text-xs text-base-content/65"><span class="flex items-center gap-2.5"><span class="h-4 w-4 shrink-0 border border-base-content/40"></span> Titre de la leçon </span><span class="text-[10px] uppercase tracking-[0.12em]">À écrire</span></li><li class="mono flex items-center justify-between gap-3 border-b border-base-content/15 px-3 py-2.5 text-xs text-base-content/65"><span class="flex items-center gap-2.5"><span class="h-4 w-4 shrink-0 border border-base-content/40"></span> Premier chapitre </span><span class="text-[10px] uppercase tracking-[0.12em]">Vide</span></li><li class="mono flex items-center justify-between gap-3 px-3 py-2.5 text-xs text-base-content/65"><span class="flex items-center gap-2.5"><span class="h-4 w-4 shrink-0 border border-base-content/40"></span> Fiche à télécharger </span><span class="text-[10px] uppercase tracking-[0.12em]">Plus tard</span></li></ul><div class="mt-6 flex items-end justify-between gap-4"><div class="flex-1"><div class="mono flex justify-between text-[10px] uppercase tracking-[0.14em] text-base-content/50"><span>Feuille de route</span><span>0 / 0</span></div><div class="mt-2 h-2 w-full border border-base-content/25 bg-base-200"></div></div><span class="display-italic shrink-0 text-lg text-base-content/45">page blanche</span></div></div></div><span class="stamp absolute -right-3 -top-4 rotate-6 bg-base-100 sm:-right-5">Page blanche</span></div></div></section><section class="border-b border-base-300"><div class="mx-auto grid max-w-6xl grid-cols-2 px-5 sm:px-8 md:grid-cols-4"><div class="border-b border-r border-base-300 px-2 py-6 sm:px-4 md:border-b-0"><p class="display text-3xl text-primary">${ssrInterpolate(unref(stats).lessons)}</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.14em] text-base-content/50">Leçons publiées</p></div><div class="border-b border-base-300 px-2 py-6 sm:px-4 md:border-b-0 md:border-r"><p class="display text-3xl text-primary">${ssrInterpolate(unref(stats).chapters)}</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.14em] text-base-content/50">Chapitres rédigés</p></div><div class="border-r border-base-300 px-2 py-6 sm:px-4"><p class="display text-3xl text-primary">${ssrInterpolate(unref(stats).members)}</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.14em] text-base-content/50">Membres inscrits</p></div><div class="px-2 py-6 sm:px-4"><p class="display text-3xl text-primary">0</p><p class="mono mt-2 text-[10px] uppercase tracking-[0.14em] text-base-content/50">Distraction</p></div></div></section><section id="methode" class="border-b border-base-300"><div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24"><div class="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16"><div><p class="eyebrow">La méthode</p><h2 class="display mt-4 text-4xl leading-tight sm:text-5xl"> Trois gestes,<br><span class="display-italic">rien de plus.</span></h2><p class="mt-5 max-w-sm text-sm leading-relaxed text-base-content/65"> Pas de gamification, pas de flux infini. Un rythme de travail tenable, pensé pour les soirs de semaine autant que pour les week-ends de révision. </p><p class="stamp mt-7 -rotate-1">Lire · Faire · Revenir</p></div><div class="border-t-2 border-base-content"><!--[-->`);
			ssrRenderList(principles, (item) => {
				_push(`<div class="grid gap-4 border-b border-base-300 py-7 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6"><span class="display text-2xl text-primary">${ssrInterpolate(item.num)}</span><div><h3 class="display text-2xl">${ssrInterpolate(item.title)}</h3><p class="mt-2 max-w-xl text-sm leading-relaxed text-base-content/65">${ssrInterpolate(item.text)}</p></div></div>`);
			});
			_push(`<!--]--></div></div></div></section><section id="lecons" class="border-b border-base-300"><div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24"><div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><div><p class="eyebrow">Le catalogue</p><h2 class="display mt-4 text-4xl leading-tight sm:text-5xl"> Un catalogue généraliste,<br><span class="display-italic">cap sur l’informatique</span></h2><p class="mt-5 max-w-2xl text-sm leading-relaxed text-base-content/65"> Étudiez ce qui vous intéresse, quel que soit votre parcours. Le numérique et l’informatique y occupent une place de choix : programmation, web, outils, culture technique et méthodes pour apprendre à apprendre. </p></div></div>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: unref(user) ? "/lecons" : "/register",
				class: "btn btn-outline btn-sm gap-2 self-start sm:self-auto"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Voir toutes les leçons `);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-up-right",
							size: 14
						}, null, _parent, _scopeId));
					} else return [createTextVNode(" Voir toutes les leçons "), createVNode(AppIcon_default, {
						name: "arrow-up-right",
						size: 14
					})];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="mt-10 grid gap-x-12 border-t-2 border-base-content sm:grid-cols-2"><!--[-->`);
			ssrRenderList(subjects, (subject, i) => {
				_push(`<div class="group flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-base-300 py-4"><span class="mono w-6 shrink-0 text-[10px] tracking-[0.12em] text-primary">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span><span class="display text-xl leading-snug transition-colors group-hover:text-primary">${ssrInterpolate(subject.name)}</span><span class="hidden h-px flex-1 self-center border-b border-dotted border-base-content/25 sm:block" aria-hidden="true"></span><span class="text-xs text-base-content/55">${ssrInterpolate(subject.detail)}</span></div>`);
			});
			_push(`<!--]--></div></div></section><section id="communaute" class="border-b border-base-300"><div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24"><p class="eyebrow">Dans le carnet</p><h2 class="display mt-4 max-w-2xl text-4xl leading-tight sm:text-5xl"> Tout ce qu’il faut pour étudier, <span class="display-italic">au même endroit</span></h2><div class="mt-10 grid gap-px border border-base-300 bg-base-300 sm:grid-cols-2 lg:grid-cols-4"><!--[-->`);
			ssrRenderList(features, (feature, i) => {
				_push(`<div class="bg-base-100 p-6"><div class="flex items-center justify-between"><span class="inline-flex h-9 w-9 items-center justify-center bg-base-content text-base-100">`);
				_push(ssrRenderComponent(AppIcon_default, {
					name: feature.icon,
					size: 17
				}, null, _parent));
				_push(`</span><span class="mono text-[10px] tracking-[0.14em] text-base-content/35">${ssrInterpolate(String(i + 1).padStart(2, "0"))}</span></div><h3 class="display mt-5 text-xl">${ssrInterpolate(feature.title)}</h3><p class="mt-2 text-sm leading-relaxed text-base-content/60">${ssrInterpolate(feature.text)}</p></div>`);
			});
			_push(`<!--]--></div></div></section><section class="border-t-2 border-primary bg-neutral text-neutral-content"><div class="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:py-20"><div><p class="mono text-[10px] uppercase tracking-[0.18em] text-neutral-content/50">Votre prochaine session</p><p class="display mt-5 max-w-2xl text-3xl leading-[1.12] sm:text-5xl"> Un chapitre, une feuille,<br><span class="display-italic text-accent">vingt-cinq minutes.</span></p></div>`);
			if (unref(user)) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/lecons",
				class: "btn btn-accent btn-lg shrink-0 gap-2"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Choisir une leçon `);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-right",
							size: 17
						}, null, _parent, _scopeId));
					} else return [createTextVNode(" Choisir une leçon "), createVNode(AppIcon_default, {
						name: "arrow-right",
						size: 17
					})];
				}),
				_: 1
			}, _parent));
			else _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/register",
				class: "btn btn-accent btn-lg shrink-0 gap-2"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Commencer maintenant `);
						_push(ssrRenderComponent(AppIcon_default, {
							name: "arrow-right",
							size: 17
						}, null, _parent, _scopeId));
					} else return [createTextVNode(" Commencer maintenant "), createVNode(AppIcon_default, {
						name: "arrow-right",
						size: 17
					})];
				}),
				_: 1
			}, _parent));
			_push(`</div></section></div>`);
		};
	}
});
// app/pages/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var pages_default = index_vue_vue_type_script_setup_true_lang_default;

export { pages_default as default };
//# sourceMappingURL=pages-Da1DkYz2.mjs.map
