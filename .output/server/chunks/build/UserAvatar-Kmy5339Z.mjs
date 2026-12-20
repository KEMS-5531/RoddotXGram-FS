import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, u as unref, V as ssrRenderAttr, x as ssrInterpolate, y as computed, W as useSSRContext } from '../_/vue.mjs';

// app/utils/format.ts
function formatRelative(value) {
	if (!value) return "";
	const date = new Date(value);
	const diff = Date.now() - date.getTime();
	if (diff < 45e3) return "À l'instant";
	const minutes = Math.floor(diff / 6e4);
	if (minutes < 60) return `Il y a ${minutes} min`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `Il y a ${hours} h`;
	const days = Math.floor(hours / 24);
	if (days === 1) return "Hier";
	if (days < 7) return `Il y a ${days} jours`;
	return date.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "short",
		year: date.getFullYear() === (/* @__PURE__ */ new Date()).getFullYear() ? void 0 : "numeric"
	});
}
function formatDate(value) {
	if (!value) return "";
	return new Date(value).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	});
}
function formatShortDate(value) {
	if (!value) return "";
	return new Date(value).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "short",
		year: "numeric"
	});
}
function formatTime(value) {
	if (!value) return "";
	return new Date(value).toLocaleTimeString("fr-FR", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function dayLabel(value) {
	const date = new Date(value);
	const today = /* @__PURE__ */ new Date();
	const yesterday = /* @__PURE__ */ new Date(Date.now() - 864e5);
	if (date.toDateString() === today.toDateString()) return "Aujourd'hui";
	if (date.toDateString() === yesterday.toDateString()) return "Hier";
	return date.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: date.getFullYear() === today.getFullYear() ? void 0 : "numeric"
	});
}
function isNewDay(current, previous) {
	if (!previous) return true;
	return new Date(current).toDateString() !== new Date(previous).toDateString();
}
function initials(name) {
	const parts = name.replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/[\s-]+/).filter(Boolean);
	if (!parts.length) return "?";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[1][0]).toUpperCase();
}
// app/components/UserAvatar.vue?vue&type=script&setup=true&lang.ts
var UserAvatar_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "UserAvatar",
	__ssrInlineRender: true,
	props: {
		name: {},
		src: { default: null },
		size: { default: "md" }
	},
	setup(__props) {
		const props = __props;
		const sizeClass = computed(() => {
			switch (props.size) {
				case "xs": return "h-7 w-7 text-[11px]";
				case "sm": return "h-8 w-8 text-xs";
				case "md": return "h-10 w-10 text-sm";
				case "lg": return "h-14 w-14 text-lg";
				default: return "h-20 w-20 text-2xl";
			}
		});
		const toneClass = computed(() => {
			const tones = [
				"bg-primary/12 text-primary",
				"bg-accent/15 text-accent",
				"bg-secondary/25 text-secondary-content"
			];
			let hash = 0;
			for (let i = 0; i < props.name.length; i++) hash = hash * 31 + props.name.charCodeAt(i) >>> 0;
			return tones[hash % tones.length];
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${ssrRenderAttrs(mergeProps({
				class: ["inline-grid shrink-0 select-none place-items-center overflow-hidden border border-base-300 font-serif font-semibold italic leading-none", [unref(sizeClass), unref(toneClass)]],
				title: props.name,
				"aria-hidden": "true"
			}, _attrs))}>`);
			if (props.src) _push(`<img${ssrRenderAttr("src", props.src)} alt="" class="h-full w-full object-cover" loading="lazy">`);
			else _push(`<!--[-->${ssrInterpolate(("initials" in _ctx ? _ctx.initials : unref(initials))(props.name))}<!--]-->`);
			_push(`</span>`);
		};
	}
});
// app/components/UserAvatar.vue
var _sfc_setup = UserAvatar_vue_vue_type_script_setup_true_lang_default.setup;
UserAvatar_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/UserAvatar.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var UserAvatar_default = Object.assign(UserAvatar_vue_vue_type_script_setup_true_lang_default, { __name: "UserAvatar" });

export { UserAvatar_default as U, formatRelative as a, formatTime as b, formatDate as c, dayLabel as d, formatShortDate as f, isNewDay as i };
//# sourceMappingURL=UserAvatar-Kmy5339Z.mjs.map
