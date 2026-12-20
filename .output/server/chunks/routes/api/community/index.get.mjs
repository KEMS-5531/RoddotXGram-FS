import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { r as requireUser, c as getUsersAvatarUrls } from '../../../_/auth.mjs';
import { u as useSupabase, f as failSupabase, b as unwrap } from '../../../_/supabase.mjs';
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

const index_get = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const supabase = useSupabase();
  const { data: sections, error: sectionsError } = await supabase.from("sections").select("id, name, slug, description, category, created_by, created_at").order("id", { ascending: false }).returns();
  if (sectionsError) failSupabase(sectionsError, "Impossible de charger les sections.");
  const sectionRows = sections != null ? sections : [];
  if (!sectionRows.length) return { sections: [] };
  const sectionIds = sectionRows.map((section) => section.id);
  const ownerIds = [
    ...new Set(
      sectionRows.map((section) => section.created_by).filter((id) => id !== null)
    )
  ];
  const [messagesRes, ownersRes] = await Promise.all([
    supabase.from("community_messages").select("section_id, created_at").in("section_id", sectionIds).returns(),
    ownerIds.length ? supabase.from("users").select("id, pseudo").in("id", ownerIds).returns() : Promise.resolve({ data: [], error: null })
  ]);
  const messages = unwrap(messagesRes, "Impossible de charger les messages.");
  const owners = unwrap(ownersRes, "Impossible de charger les auteurs.");
  const pseudoById = new Map((owners != null ? owners : []).map((owner) => [owner.id, owner.pseudo]));
  const avatarByUser = await getUsersAvatarUrls(ownerIds);
  const statsBySection = /* @__PURE__ */ new Map();
  for (const message of messages != null ? messages : []) {
    const stats = (_a = statsBySection.get(message.section_id)) != null ? _a : { count: 0, lastMessageAt: null };
    stats.count += 1;
    if (!stats.lastMessageAt || new Date(message.created_at) > new Date(stats.lastMessageAt)) {
      stats.lastMessageAt = message.created_at;
    }
    statsBySection.set(message.section_id, stats);
  }
  const rows = sectionRows.map((section) => {
    var _a2, _b, _c;
    const stats = (_a2 = statsBySection.get(section.id)) != null ? _a2 : { count: 0, lastMessageAt: null };
    return {
      id: section.id,
      name: section.name,
      slug: section.slug,
      description: section.description,
      category: section.category,
      createdBy: section.created_by,
      creatorPseudo: section.created_by !== null ? (_b = pseudoById.get(section.created_by)) != null ? _b : null : null,
      creatorAvatarUrl: section.created_by !== null ? (_c = avatarByUser.get(section.created_by)) != null ? _c : null : null,
      createdAt: section.created_at,
      messageCount: stats.count,
      lastMessageAt: stats.lastMessageAt,
      isOwner: section.created_by !== null && section.created_by === user.id,
      canModerate: user.role === "admin"
    };
  }).sort((a, b) => {
    var _a2, _b;
    const aActivity = new Date((_a2 = a.lastMessageAt) != null ? _a2 : a.createdAt).getTime();
    const bActivity = new Date((_b = b.lastMessageAt) != null ? _b : b.createdAt).getTime();
    if (bActivity !== aActivity) return bActivity - aActivity;
    return b.id - a.id;
  });
  return { sections: rows };
});

export { index_get as default };
//# sourceMappingURL=index.get.mjs.map
