import { d as defineEventHandler, g as getRouterParam, r as readBody } from '../../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../../_/auth.mjs';
import { r as requireVerifiedEmail } from '../../../../../_/emailVerification.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError } from '../../../../../_/supabase.mjs';
import { b as cleanMultiline } from '../../../../../_/validation.mjs';
import 'unhead/server';
import '../../../../../_/vue.mjs';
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
import '../../../../../_/mail.mjs';
import '@supabase/supabase-js';

const messages_post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  requireVerifiedEmail(user);
  const sectionId = parseId(getRouterParam(event, "id"));
  const body = (_a = await readBody(event)) != null ? _a : {};
  const supabase = useSupabase();
  const { data: section, error: sectionError } = await supabase.from("sections").select("id").eq("id", sectionId).maybeSingle();
  if (sectionError) failSupabase(sectionError, "Impossible de v\xE9rifier la section.");
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a \xE9t\xE9 supprim\xE9e.");
  }
  const contentRaw = typeof body.content === "string" ? body.content.trim() : "";
  if (!contentRaw) {
    throw apiError(400, "\xC9crivez un message avant de l\u2019envoyer.");
  }
  if (contentRaw.length > 1e3) {
    throw apiError(400, "Le message ne doit pas d\xE9passer 1000 caract\xE8res.");
  }
  const content = cleanMultiline(contentRaw, 1e3);
  const isHelp = body.isHelp === true;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { data: created, error } = await supabase.from("community_messages").insert({
    section_id: sectionId,
    user_id: user.id,
    content,
    is_help: isHelp,
    created_at: now
  }).select("id").single();
  if (error || !created) failSupabase(error, "Impossible d\u2019envoyer le message.");
  return {
    message: {
      id: created.id,
      sectionId,
      content,
      isHelp,
      createdAt: now,
      userId: user.id,
      pseudo: user.pseudo,
      avatarUrl: user.avatarUrl,
      canDelete: true
    }
  };
});

export { messages_post as default };
//# sourceMappingURL=messages.post.mjs.map
