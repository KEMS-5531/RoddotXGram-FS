import { A as AppModal_default } from './AppModal-DNImS5b9.mjs';
import { q as defineComponent, g as ssrRenderComponent, z as withCtx, x as ssrInterpolate, _ as includeBooleanAttr, j as createVNode, a5 as toDisplayString, a6 as openBlock, a7 as createBlock, O as createCommentVNode, H as createTextVNode, w as mergeProps, W as useSSRContext } from '../_/vue.mjs';

// app/components/ConfirmDialog.vue?vue&type=script&setup=true&lang.ts
var ConfirmDialog_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ConfirmDialog",
	__ssrInlineRender: true,
	props: {
		open: { type: Boolean },
		title: {},
		message: {},
		confirmLabel: { default: "Confirmer" },
		loading: {
			type: Boolean,
			default: false
		}
	},
	emits: ["close", "confirm"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(AppModal_default, mergeProps({
				open: __props.open,
				title: __props.title,
				"max-width": "max-w-md",
				onClose: ($event) => emit("close")
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<p class="text-sm leading-relaxed text-base-content/70"${_scopeId}>${ssrInterpolate(__props.message)}</p><div class="mt-7 flex justify-end gap-2"${_scopeId}><button type="button" class="btn btn-ghost btn-sm"${includeBooleanAttr(__props.loading) ? " disabled" : ""}${_scopeId}>Annuler</button><button type="button" class="btn btn-error btn-sm gap-2"${includeBooleanAttr(__props.loading) ? " disabled" : ""}${_scopeId}>`);
						if (__props.loading) _push(`<span class="loading loading-spinner loading-xs"${_scopeId}></span>`);
						else _push(`<!---->`);
						_push(` ${ssrInterpolate(__props.confirmLabel)}</button></div>`);
					} else return [createVNode("p", { class: "text-sm leading-relaxed text-base-content/70" }, toDisplayString(__props.message), 1), createVNode("div", { class: "mt-7 flex justify-end gap-2" }, [createVNode("button", {
						type: "button",
						class: "btn btn-ghost btn-sm",
						disabled: __props.loading,
						onClick: ($event) => emit("close")
					}, "Annuler", 8, ["disabled", "onClick"]), createVNode("button", {
						type: "button",
						class: "btn btn-error btn-sm gap-2",
						disabled: __props.loading,
						onClick: ($event) => emit("confirm")
					}, [__props.loading ? (openBlock(), createBlock("span", {
						key: 0,
						class: "loading loading-spinner loading-xs"
					})) : createCommentVNode("", true), createTextVNode(" " + toDisplayString(__props.confirmLabel), 1)], 8, ["disabled", "onClick"])])];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/components/ConfirmDialog.vue
var _sfc_setup = ConfirmDialog_vue_vue_type_script_setup_true_lang_default.setup;
ConfirmDialog_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ConfirmDialog.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ConfirmDialog_default = Object.assign(ConfirmDialog_vue_vue_type_script_setup_true_lang_default, { __name: "ConfirmDialog" });

export { ConfirmDialog_default as C };
//# sourceMappingURL=ConfirmDialog-B6jQeizE.mjs.map
