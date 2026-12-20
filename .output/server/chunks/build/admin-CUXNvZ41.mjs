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

// app/middleware/admin.ts
var admin_default = defineNuxtRouteMiddleware(() => {
	const user = useAuthUser();
	if (!user.value) return navigateTo({
		path: "/login",
		query: { redirect: "/admin" }
	});
	if (user.value.role !== "admin") return navigateTo("/tableau-de-bord");
});

export { admin_default as default };
//# sourceMappingURL=admin-CUXNvZ41.mjs.map
