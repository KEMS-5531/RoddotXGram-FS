import { d as defineEventHandler, g as getRouterParam } from '../../../../nitro/nitro.mjs';
import { r as requireUser, c as getUsersAvatarUrls } from '../../../../_/auth.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError } from '../../../../_/supabase.mjs';
import 'unhead/server';
import '../../../../_/vue.mjs';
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
import '../../../../_/emailVerification.mjs';
import '../../../../_/mail.mjs';
import '@supabase/supabase-js';

const _id__get = defineEventHandler(async (event) => {
  var _a, _b;
  const user = await requireUser(event);
  const sectionId = parseId(getRouterParam(event, "id"));
  const supabase = useSupabase();
  const { data: section, error: sectionError } = await supabase.from("sections").select("id, name, slug, description, category, created_by, created_at").eq("id", sectionId).maybeSingle();
  if (sectionError) failSupabase(sectionError, "Impossible de charger la section.");
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a \xE9t\xE9 supprim\xE9e.");
  }
  const { data: messages, error: messagesError } = await supabase.from("community_messages").select("id, content, is_help, created_at, user_id").eq("section_id", sectionId).order("created_at", { ascending: true }).order("id", { ascending: true }).returns();
  if (messagesError) failSupabase(messagesError, "Impossible de charger les messages.");
  const messageRows = messages != null ? messages : [];
  const pseudoIds = [
    ...new Set(
      [section.created_by, ...messageRows.map((message) => message.user_id)].filter(
        (id) => id !== null
      )
    )
  ];
  const { data: users, error: usersError } = pseudoIds.length ? await supabase.from("users").select("id, pseudo").in("id", pseudoIds).returns() : { data: [], error: null };
  if (usersError) failSupabase(usersError, "Impossible de charger les auteurs.");
  const pseudoById = new Map((users != null ? users : []).map((row) => [row.id, row.pseudo]));
  const avatarByUser = await getUsersAvatarUrls(pseudoIds);
  const isOwner = section.created_by !== null && section.created_by === user.id;
  const isAdmin = user.role === "admin";
  const lastMessageAt = messageRows.length ? messageRows[messageRows.length - 1].created_at : null;
  return {
    section: {
      id: section.id,
      name: section.name,
      slug: section.slug,
      description: section.description,
      category: section.category,
      createdBy: section.created_by,
      creatorPseudo: section.created_by !== null ? (_a = pseudoById.get(section.created_by)) != null ? _a : null : null,
      creatorAvatarUrl: section.created_by !== null ? (_b = avatarByUser.get(section.created_by)) != null ? _b : null : null,
      createdAt: section.created_at,
      messageCount: messageRows.length,
      lastMessageAt,
      isOwner,
      canModerate: isAdmin
    },
    messages: messageRows.map((row) => {
      var _a2;
      return {
        id: row.id,
        content: row.content,
        isHelp: Boolean(row.is_help),
        createdAt: row.created_at,
        userId: row.user_id,
        pseudo: (row.user_id !== null ? pseudoById.get(row.user_id) : null) || "\xC9quipe Roddotxgram",
        avatarUrl: row.user_id !== null ? (_a2 = avatarByUser.get(row.user_id)) != null ? _a2 : null : null,
        canDelete: row.user_id === user.id || isOwner || isAdmin
      };
    })
  };
});

export { _id__get as default };
//# sourceMappingURL=_id_.get.mjs.map
