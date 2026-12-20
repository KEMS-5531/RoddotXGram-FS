import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { i as getSessionUser } from '../../../_/auth.mjs';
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

const me_get = defineEventHandler(async (event) => {
  const user = await getSessionUser(event);
  return { user };
});

export { me_get as default };
//# sourceMappingURL=me.get.mjs.map
