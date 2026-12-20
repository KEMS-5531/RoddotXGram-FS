import { q as defineComponent, v as ssrRenderAttrs, W as useSSRContext } from '../_/vue.mjs';

// app/pages/etudes.vue?vue&type=script&setup=true&lang.ts
var etudes_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "etudes",
	__ssrInlineRender: true,
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}></div>`);
		};
	}
});
// app/pages/etudes.vue
var _sfc_setup = etudes_vue_vue_type_script_setup_true_lang_default.setup;
etudes_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/etudes.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var etudes_default = etudes_vue_vue_type_script_setup_true_lang_default;

export { etudes_default as default };
//# sourceMappingURL=etudes-BqAavkBz.mjs.map
