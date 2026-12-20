import { _ as _plugin_vue_export_helper_default, A as AppIcon_default } from '../virtual/entry.mjs';
import { q as defineComponent, Z as watch, a3 as ssrRenderTeleport, G as ssrRenderClass, V as ssrRenderAttr, x as ssrInterpolate, g as ssrRenderComponent, a4 as ssrRenderSlot, W as useSSRContext } from '../_/vue.mjs';

// app/utils/errors.ts
function apiErrorText(error, fallback = "Une erreur est survenue. Réessayez.") {
	const e = error;
	return e?.data?.data?.message || e?.data?.message || e?.data?.statusMessage || e?.statusMessage || fallback;
}
// app/components/AppModal.vue?vue&type=script&setup=true&lang.ts
var AppModal_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AppModal",
	__ssrInlineRender: true,
	props: {
		open: { type: Boolean },
		title: {},
		subtitle: {},
		maxWidth: { default: "max-w-lg" }
	},
	emits: ["close"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		function updateOverflow() {}
		watch(() => props.open, updateOverflow, { immediate: true });
		return (_ctx, _push, _parent, _attrs) => {
			ssrRenderTeleport(_push, (_push) => {
				if (__props.open) {
					_push(`<div class="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="presentation" data-v-9670f65b><div class="${ssrRenderClass([__props.maxWidth, "max-h-[92vh] w-full overflow-hidden border border-base-content bg-base-100 shadow-[6px_6px_0_0_var(--color-primary)] sm:max-h-[88vh]"])}" role="dialog" aria-modal="true"${ssrRenderAttr("aria-label", __props.title)} data-v-9670f65b><div class="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6" data-v-9670f65b><div class="min-w-0" data-v-9670f65b><h3 class="display text-xl" data-v-9670f65b>${ssrInterpolate(__props.title)}</h3>`);
					if (__props.subtitle) _push(`<p class="mt-1 text-sm text-base-content/55" data-v-9670f65b>${ssrInterpolate(__props.subtitle)}</p>`);
					else _push(`<!---->`);
					_push(`</div><button type="button" class="p-1 text-base-content/55 transition-colors hover:text-base-content" aria-label="Fermer" data-v-9670f65b>`);
					_push(ssrRenderComponent(AppIcon_default, {
						name: "x",
						size: 18
					}, null, _parent));
					_push(`</button></div><div class="max-h-[72vh] overflow-y-auto px-5 py-5 sm:px-6" data-v-9670f65b>`);
					ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
					_push(`</div></div></div>`);
				} else _push(`<!---->`);
			}, "body", false, _parent);
		};
	}
});
// app/components/AppModal.vue
var _sfc_setup = AppModal_vue_vue_type_script_setup_true_lang_default.setup;
AppModal_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppModal.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var AppModal_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(AppModal_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-9670f65b"]]), { __name: "AppModal" });

export { AppModal_default as A, apiErrorText as a };
//# sourceMappingURL=AppModal-DNImS5b9.mjs.map
