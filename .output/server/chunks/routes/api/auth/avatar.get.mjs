import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { r as requireUser, g as getUserAvatarUrl, e as getAvatarQuota } from '../../../_/auth.mjs';
import 'unhead/server';
import '../../../_/vue.mjs';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../../../_/supabase.mjs';
import '@supabase/supabase-js';
import '../../../_/emailVerification.mjs';
import '../../../_/mail.mjs';

const avatar_get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const isAdmin = user.role === "admin";
  if (isAdmin) {
    return {
      avatarUrl: await getUserAvatarUrl(user.id),
      quota: { used: 0, remaining: 999, limit: 999, canChange: true, nextChangeAt: null, unlimited: true }
    };
  }
  const [quota, avatarUrl] = await Promise.all([getAvatarQuota(user.id), getUserAvatarUrl(user.id)]);
  return { avatarUrl, quota };
});

export { avatar_get as default };
//# sourceMappingURL=avatar.get.mjs.map
