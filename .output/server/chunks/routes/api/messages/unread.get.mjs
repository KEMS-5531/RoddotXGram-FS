import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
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
import '../../../_/emailVerification.mjs';
import '../../../_/mail.mjs';
import '@supabase/supabase-js';

const unread_get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const supabase = useSupabase();
  const { count, error } = await supabase.from("direct_messages").select("*", { count: "exact", head: true }).eq("recipient_id", user.id).is("read_at", null);
  if (error) failSupabase(error, "Impossible de compter les messages non lus.");
  return { count: Number(count) };
});

export { unread_get as default };
//# sourceMappingURL=unread.get.mjs.map
