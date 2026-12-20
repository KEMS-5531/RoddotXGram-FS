import { v as defineNuxtRouteMiddleware, o as useAuthUser, n as navigateTo } from '../virtual/entry.mjs';
import 'node:http';
import 'node:https';
import '../nitro/nitro.mjs';
import 'unhead/server';
import '../_/vue.mjs';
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

// app/middleware/guest.ts
var guest_default = defineNuxtRouteMiddleware((to) => {
	if (useAuthUser().value) {
		const redirect = typeof to.query.redirect === "string" && to.query.redirect.startsWith("/") ? to.query.redirect : "/tableau-de-bord";
		return navigateTo(redirect);
	}
});

export { guest_default as default };
//# sourceMappingURL=guest-DeH-MRIw.mjs.map
