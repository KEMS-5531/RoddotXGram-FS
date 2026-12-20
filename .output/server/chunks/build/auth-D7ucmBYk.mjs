import { _ as _plugin_vue_export_helper_default, w as AppLogo_default, s as ssrRenderNuxtLink, A as AppIcon_default, N as NuxtLink } from '../virtual/entry.mjs';
import { T as ThemeSwitcher_default } from './ThemeSwitcher-ClGorqy2.mjs';
import { v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, z as withCtx, j as createVNode, H as createTextVNode, a4 as ssrRenderSlot, W as useSSRContext } from '../_/vue.mjs';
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

// app/layouts/auth.vue
var _sfc_main = {};
function _sfc_ssrRender(_ctx, _push, _parent, _attrs) {
	_push(`<div${ssrRenderAttrs(mergeProps({ class: "grid min-h-screen lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" }, _attrs))}><div class="relative hidden flex-col justify-between border-r-2 border-primary bg-neutral px-10 py-10 text-neutral-content lg:flex"><div class="flex items-center justify-between">`);
	_push(ssrRenderComponent(AppLogo_default, { tone: "neutral" }, null, _parent));
	_push(ssrRenderNuxtLink(NuxtLink, {
		to: "/",
		class: "mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-neutral-content/60 transition-colors hover:text-neutral-content"
	}, {
		default: withCtx((_, _push, _parent, _scopeId) => {
			if (_push) {
				_push(ssrRenderComponent(AppIcon_default, {
					name: "arrow-left",
					size: 13
				}, null, _parent, _scopeId));
				_push(` Accueil `);
			} else return [createVNode(AppIcon_default, {
				name: "arrow-left",
				size: 13
			}), createTextVNode(" Accueil ")];
		}),
		_: 1
	}, _parent));
	_push(`</div><div class="max-w-md"><p class="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neutral-content/50"><span class="inline-block h-0.5 w-2 bg-accent" aria-hidden="true"></span> Carnet d’études généraliste · Roddotxgram </p><p class="display mt-5 text-4xl leading-[1.12] text-neutral-content"> On retient mieux ce que l’on a <span class="display-italic text-accent">essayé</span> de retrouver. </p><p class="mt-5 max-w-sm text-sm leading-relaxed text-neutral-content/60"> Tous les sujets, avec une orientation vers l’informatique et le numérique : des leçons avec leurs chapitres, leur feuille de route, leur documentation, leurs vidéos et leurs fiches. Plus une communauté pour ne pas réviser seul. </p></div><div class="mono grid grid-cols-3 gap-3 border-t border-neutral-content/20 pt-5 text-[10px] uppercase tracking-[0.15em] text-neutral-content/45"><span><span class="text-accent">01</span> — Lire</span><span><span class="text-accent">02</span> — Faire</span><span><span class="text-accent">03</span> — Revenir</span></div></div><div class="flex min-h-screen flex-col px-5 py-6 sm:px-10 sm:py-8"><div class="flex items-center justify-between lg:hidden">`);
	_push(ssrRenderComponent(AppLogo_default, null, null, _parent));
	_push(`<div class="flex items-center gap-1">`);
	_push(ssrRenderComponent(ThemeSwitcher_default, null, null, _parent));
	_push(ssrRenderNuxtLink(NuxtLink, {
		to: "/",
		class: "p-1.5 text-base-content/60 hover:text-base-content",
		"aria-label": "Accueil"
	}, {
		default: withCtx((_, _push, _parent, _scopeId) => {
			if (_push) _push(ssrRenderComponent(AppIcon_default, {
				name: "arrow-left",
				size: 18
			}, null, _parent, _scopeId));
			else return [createVNode(AppIcon_default, {
				name: "arrow-left",
				size: 18
			})];
		}),
		_: 1
	}, _parent));
	_push(`</div></div><div class="hidden justify-end lg:flex">`);
	_push(ssrRenderComponent(ThemeSwitcher_default, null, null, _parent));
	_push(`</div><main class="flex flex-1 items-center justify-center py-10">`);
	ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
	_push(`</main><p class="mono text-center text-[10px] uppercase tracking-[0.15em] text-base-content/35"> Roddotxgram — apprendre ensemble, à son rythme </p></div></div>`);
}
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/auth.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var auth_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["ssrRender", _sfc_ssrRender]]);

export { auth_default as default };
//# sourceMappingURL=auth-D7ucmBYk.mjs.map
