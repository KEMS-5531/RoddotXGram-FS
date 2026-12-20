import { d as defineEventHandler, r as readBody } from '../../nitro/nitro.mjs';
import { r as requireUser } from '../../_/auth.mjs';
import { r as requireVerifiedEmail } from '../../_/emailVerification.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../_/supabase.mjs';
import { b as cleanMultiline } from '../../_/validation.mjs';
import 'unhead/server';
import '../../_/vue.mjs';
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
import '../../_/mail.mjs';
import '@supabase/supabase-js';

const index_post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  requireVerifiedEmail(user);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const recipientId = body.recipientId;
  if (typeof recipientId !== "number" || !Number.isInteger(recipientId) || recipientId <= 0) {
    throw apiError(400, "Destinataire invalide.");
  }
  if (recipientId === user.id) {
    throw apiError(400, "Vous ne pouvez pas vous envoyer de message \xE0 vous-m\xEAme.");
  }
  const contentRaw = typeof body.content === "string" ? body.content.trim() : "";
  if (!contentRaw) {
    throw apiError(400, "\xC9crivez un message avant de l\u2019envoyer.");
  }
  if (contentRaw.length > 1e3) {
    throw apiError(400, "Le message ne doit pas d\xE9passer 1000 caract\xE8res.");
  }
  const supabase = useSupabase();
  const { data: recipient, error: recipientError } = await supabase.from("users").select("id").eq("id", recipientId).maybeSingle();
  if (recipientError) failSupabase(recipientError, "Impossible de v\xE9rifier le destinataire.");
  if (!recipient) {
    throw apiError(404, "Ce membre n'existe pas.");
  }
  const content = cleanMultiline(contentRaw, 1e3);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { data: created, error } = await supabase.from("direct_messages").insert({
    sender_id: user.id,
    recipient_id: recipientId,
    content,
    read_at: null,
    created_at: now
  }).select("id").single();
  if (error || !created) failSupabase(error, "Impossible d\u2019envoyer le message.");
  return {
    message: {
      id: created.id,
      content,
      createdAt: now,
      senderId: user.id,
      mine: true
    }
  };
});

export { index_post as default };
//# sourceMappingURL=index2.post.mjs.map
