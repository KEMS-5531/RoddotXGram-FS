import { A as AppIcon_default } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, W as useSSRContext } from '../_/vue.mjs';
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

// app/pages/messages/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "hidden min-h-[520px] flex-col items-center justify-center gap-3 p-8 text-center lg:flex" }, _attrs))}><span class="grid h-14 w-14 place-items-center border border-base-300 text-primary">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "message",
				size: 24
			}, null, _parent));
			_push(`</span><h2 class="display mt-2 text-2xl">Vos conversations privées</h2><p class="max-w-sm text-sm leading-relaxed text-base-content/60"> Sélectionnez une conversation dans la liste pour l’ouvrir, ou utilisez « Nouveau message » pour écrire à un membre. </p><div class="mono mt-3 flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.12em] text-base-content/45"><span class="inline-flex items-center gap-1.5">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "lock",
				size: 12
			}, null, _parent));
			_push(` Échanges privés </span><span class="inline-flex items-center gap-1.5">`);
			_push(ssrRenderComponent(AppIcon_default, {
				name: "clock",
				size: 12
			}, null, _parent));
			_push(` Mise à jour automatique </span></div></div>`);
		};
	}
});
// app/pages/messages/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/messages/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var messages_default = index_vue_vue_type_script_setup_true_lang_default;

export { messages_default as default };
//# sourceMappingURL=messages-BNrRPZUj.mjs.map
