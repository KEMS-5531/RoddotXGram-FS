import { r as requireUser } from './auth.mjs';
import { a as apiError } from './supabase.mjs';

async function requireAdmin(event) {
  const user = await requireUser(event);
  if (user.role !== "admin") {
    throw apiError(403, "Acc\xE8s administrateur requis.");
  }
  return user;
}

export { requireAdmin as r };
//# sourceMappingURL=admin.mjs.map
