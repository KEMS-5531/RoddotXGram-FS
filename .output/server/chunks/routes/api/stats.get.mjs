import { d as defineEventHandler } from '../../nitro/nitro.mjs';
import { u as useSupabase, f as failSupabase } from '../../_/supabase.mjs';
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
import '@supabase/supabase-js';

const stats_get = defineEventHandler(async (event) => {
  const supabase = useSupabase();
  const count = async (table) => {
    const { count: count2, error } = await supabase.from(table).select("*", { count: "exact", head: true });
    if (error) failSupabase(error, `Impossible de compter ${table}.`);
    return count2 != null ? count2 : 0;
  };
  const [lessons, chapters, docs, videos, archives, members, sections] = await Promise.all([
    count("lessons"),
    count("lesson_chapters"),
    count("lesson_docs"),
    count("lesson_videos"),
    count("lesson_archives"),
    count("users"),
    count("sections")
  ]);
  return {
    lessons,
    chapters,
    docs,
    videos,
    archives,
    members,
    sections
  };
});

export { stats_get as default };
//# sourceMappingURL=stats.get.mjs.map
