import { t as useTheme, e as ssrRenderList, A as AppIcon_default } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, a8 as ssrRenderStyle, u as unref, G as ssrRenderClass, V as ssrRenderAttr, x as ssrInterpolate, g as ssrRenderComponent, E as ref, W as useSSRContext } from '../_/vue.mjs';

// app/components/ThemeSwitcher.vue?vue&type=script&setup=true&lang.ts
var ThemeSwitcher_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ThemeSwitcher",
	__ssrInlineRender: true,
	props: { placement: { default: "bottom" } },
	setup(__props) {
		const props = __props;
		const { palette, mode, PALETTES} = useTheme();
		const detailsEl = ref(null);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<details${ssrRenderAttrs(mergeProps({
				ref_key: "detailsEl",
				ref: detailsEl,
				class: ["dropdown dropdown-end", props.placement === "top" ? "dropdown-top" : "dropdown-bottom"]
			}, _attrs))}><summary class="inline-flex cursor-pointer list-none items-center gap-2 border border-base-300 px-3 py-1.5 text-xs transition-colors hover:border-base-content/50 [&amp;::-webkit-details-marker]:hidden" aria-label="Changer de thème et de palette"><span class="mono text-[10px] uppercase tracking-[0.14em]">Apparence</span><span class="h-2 w-2 border border-base-content/30" style="${ssrRenderStyle({ backgroundColor: unref(mode) === "dark" ? "#17140f" : "#f4efe3" })}"></span></summary><div class="${ssrRenderClass([props.placement === "top" ? "mb-2" : "mt-2", "dropdown-content z-50 w-72 border border-base-300 bg-base-100 p-4 shadow-sm"])}"><p class="eyebrow">Mode d&#39;affichage</p><div class="mt-2 grid grid-cols-2 border border-base-300"><button type="button" class="${ssrRenderClass([unref(mode) === "light" ? "bg-base-content text-base-100" : "text-base-content/65 hover:bg-base-200", "px-3 py-2 text-xs transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(mode) === "light")}> Clair </button><button type="button" class="${ssrRenderClass([unref(mode) === "dark" ? "bg-base-content text-base-100" : "text-base-content/65 hover:bg-base-200", "border-l border-base-300 px-3 py-2 text-xs transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(mode) === "dark")}> Sombre </button></div><p class="eyebrow mt-5">Palette</p><div class="mt-2 grid grid-cols-2 gap-2"><!--[-->`);
			ssrRenderList(unref(PALETTES), (item) => {
				_push(`<button type="button" class="${ssrRenderClass([unref(palette) === item.id ? "border-base-content" : "border-base-300 hover:border-base-content/40", "border p-2 text-left transition-colors"])}"${ssrRenderAttr("aria-pressed", unref(palette) === item.id)}><span class="flex h-5 w-full"><!--[-->`);
				ssrRenderList(item.colors, (color) => {
					_push(`<span class="h-full flex-1" style="${ssrRenderStyle({ backgroundColor: color })}"></span>`);
				});
				_push(`<!--]--></span><span class="mt-1.5 flex items-center justify-between text-xs"><span>${ssrInterpolate(item.name)}</span>`);
				if (unref(palette) === item.id) _push(ssrRenderComponent(AppIcon_default, {
					name: "check",
					size: 12
				}, null, _parent));
				else _push(`<!---->`);
				_push(`</span></button>`);
			});
			_push(`<!--]--></div><p class="mt-4 font-mono text-[10px] leading-relaxed text-base-content/45"> Quatre encres d’atelier, claires ou sombres. Choix mémorisé sur cet appareil. </p></div></details>`);
		};
	}
});
// app/components/ThemeSwitcher.vue
var _sfc_setup = ThemeSwitcher_vue_vue_type_script_setup_true_lang_default.setup;
ThemeSwitcher_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ThemeSwitcher.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ThemeSwitcher_default = Object.assign(ThemeSwitcher_vue_vue_type_script_setup_true_lang_default, { __name: "ThemeSwitcher" });

export { ThemeSwitcher_default as T };
//# sourceMappingURL=ThemeSwitcher-ClGorqy2.mjs.map
