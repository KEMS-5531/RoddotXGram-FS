import { c as useAuth, b as useToast, A as AppIcon_default } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, g as ssrRenderComponent, x as ssrInterpolate, E as ref, W as useSSRContext } from '../_/vue.mjs';

// app/components/ResendVerificationButton.vue?vue&type=script&setup=true&lang.ts
var ResendVerificationButton_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ResendVerificationButton",
	__ssrInlineRender: true,
	props: { label: { default: "Renvoyer l’e-mail de vérification" } },
	setup(__props) {
		const { user} = useAuth();
		useToast();
		const sending = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<button${ssrRenderAttrs(mergeProps({
				type: "button",
				class: "btn btn-outline btn-xs shrink-0 gap-1.5",
				disabled: unref(sending) || !unref(user) || unref(user).emailVerified
			}, _attrs))}>`);
			if (unref(sending)) _push(`<span class="loading loading-spinner loading-xs"></span>`);
			else _push(ssrRenderComponent(AppIcon_default, {
				name: "mail",
				size: 13
			}, null, _parent));
			_push(` ${ssrInterpolate(__props.label)}</button>`);
		};
	}
});
// app/components/ResendVerificationButton.vue
var _sfc_setup = ResendVerificationButton_vue_vue_type_script_setup_true_lang_default.setup;
ResendVerificationButton_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ResendVerificationButton.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ResendVerificationButton_default = Object.assign(ResendVerificationButton_vue_vue_type_script_setup_true_lang_default, { __name: "ResendVerificationButton" });

export { ResendVerificationButton_default as R };
//# sourceMappingURL=ResendVerificationButton-DljWNJHP.mjs.map
