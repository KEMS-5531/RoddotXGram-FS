import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { r as requireVerifiedEmail } from '../../../_/emailVerification.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { c as cleanText, b as cleanMultiline, S as SECTION_CATEGORIES, s as slugify } from '../../../_/validation.mjs';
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
import '../../../_/mail.mjs';
import '@supabase/supabase-js';

const index_post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  requireVerifiedEmail(user);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const nameRaw = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim() : "";
  if (nameRaw.length < 3 || nameRaw.length > 60) {
    throw apiError(400, "Le nom de la section doit contenir entre 3 et 60 caract\xE8res.");
  }
  const name = cleanText(nameRaw, 60);
  const descriptionRaw = typeof body.description === "string" ? body.description.trim() : "";
  if (descriptionRaw.length > 300) {
    throw apiError(400, "La description ne doit pas d\xE9passer 300 caract\xE8res.");
  }
  const description = cleanMultiline(descriptionRaw, 300);
  const category = typeof body.category === "string" ? body.category : "G\xE9n\xE9ral";
  if (!SECTION_CATEGORIES.includes(category)) {
    throw apiError(400, "Choisissez une cat\xE9gorie valide.");
  }
  const supabase = useSupabase();
  const { data: existingNames, error: existingError } = await supabase.from("sections").select("id, name").returns();
  if (existingError) failSupabase(existingError, "Impossible de v\xE9rifier les sections.");
  if ((existingNames != null ? existingNames : []).some((section) => section.name.toLowerCase() === name.toLowerCase())) {
    throw apiError(409, "Une section porte d\xE9j\xE0 ce nom. Choisissez un titre diff\xE9rent.");
  }
  const base = slugify(name);
  let slug = base;
  let suffix = 2;
  for (; ; ) {
    const { data: taken, error: takenError } = await supabase.from("sections").select("id").eq("slug", slug).maybeSingle();
    if (takenError) failSupabase(takenError, "Impossible de v\xE9rifier l\u2019adresse de la section.");
    if (!taken) break;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { data: created, error } = await supabase.from("sections").insert({
    name,
    slug,
    description,
    category,
    created_by: user.id,
    created_at: now
  }).select("id, name, slug, description, category, created_by, created_at").single();
  if (error || !created) {
    failSupabase(error, "Impossible de cr\xE9er la section.", "Une section porte d\xE9j\xE0 ce nom. Choisissez un titre diff\xE9rent.");
  }
  return {
    section: {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      category: created.category,
      createdBy: created.created_by,
      creatorPseudo: user.pseudo,
      createdAt: created.created_at,
      messageCount: 0,
      lastMessageAt: null,
      isOwner: true
    }
  };
});

export { index_post as default };
//# sourceMappingURL=index.post.mjs.map
