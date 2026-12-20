import { d as defineEventHandler, e as getQuery } from '../../../nitro/nitro.mjs';
import { r as requireUser, c as getUsersAvatarUrls } from '../../../_/auth.mjs';
import { c as cleanText } from '../../../_/validation.mjs';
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

const conversations_get = defineEventHandler(async (event) => {
  var _a, _b;
  const user = await requireUser(event);
  const isAdmin = user.role === "admin";
  const query = getQuery(event);
  const search = cleanText(query.search, 80).toLowerCase();
  const supabase = useSupabase();
  let messagesQuery = supabase.from("direct_messages").select("id, sender_id, recipient_id, content, created_at, read_at");
  if (!isAdmin) {
    messagesQuery = messagesQuery.or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`);
  }
  const { data: messages, error: messagesError } = await messagesQuery.order("created_at", { ascending: true }).order("id", { ascending: true }).returns();
  if (messagesError) failSupabase(messagesError, "Impossible de charger les conversations.");
  if (isAdmin) {
    const state = /* @__PURE__ */ new Map();
    for (const message of messages != null ? messages : []) {
      const a = Math.min(message.sender_id, message.recipient_id);
      const b = Math.max(message.sender_id, message.recipient_id);
      const key = `${a}-${b}`;
      const current = (_a = state.get(key)) != null ? _a : {
        key,
        a,
        b,
        lastMessage: "",
        lastAt: "",
        lastSenderId: a,
        lastId: 0,
        matchedSearch: false
      };
      current.lastMessage = message.content;
      current.lastAt = message.created_at;
      current.lastSenderId = message.sender_id;
      current.lastId = message.id;
      if (search && message.content.toLowerCase().includes(search)) {
        current.matchedSearch = true;
      }
      state.set(key, current);
    }
    if (!state.size) return { conversations: [] };
    const ids = [...new Set([...state.values()].flatMap((row) => [row.a, row.b]))];
    const { data: users2, error: usersError2 } = await supabase.from("users").select("id, pseudo, bio").in("id", ids).returns();
    if (usersError2) failSupabase(usersError2, "Impossible de charger les membres.");
    const userById2 = new Map((users2 != null ? users2 : []).map((row) => [row.id, row]));
    const avatarByUser2 = await getUsersAvatarUrls(ids);
    const rows2 = [...state.values()].filter((row) => {
      if (!search) return true;
      if (row.matchedSearch) return true;
      return [row.a, row.b].some((id) => {
        var _a2, _b2;
        const profile = userById2.get(id);
        return ((_a2 = profile == null ? void 0 : profile.pseudo) != null ? _a2 : "").toLowerCase().includes(search) || ((_b2 = profile == null ? void 0 : profile.bio) != null ? _b2 : "").toLowerCase().includes(search);
      });
    });
    return {
      conversations: rows2.map((row) => {
        var _a2, _b2, _c, _d, _e;
        const a = userById2.get(row.a);
        const b = userById2.get(row.b);
        const pseudoA = (_a2 = a == null ? void 0 : a.pseudo) != null ? _a2 : "Membre";
        const pseudoB = (_b2 = b == null ? void 0 : b.pseudo) != null ? _b2 : "Membre";
        return {
          key: row.key,
          userId: row.a,
          otherUserId: row.b,
          pseudo: `${pseudoA} \u2194 ${pseudoB}`,
          bio: "",
          avatarUrl: (_c = avatarByUser2.get(row.a)) != null ? _c : null,
          participants: [
            { id: row.a, pseudo: pseudoA, avatarUrl: (_d = avatarByUser2.get(row.a)) != null ? _d : null },
            { id: row.b, pseudo: pseudoB, avatarUrl: (_e = avatarByUser2.get(row.b)) != null ? _e : null }
          ],
          lastMessage: row.lastMessage,
          lastAt: row.lastAt,
          lastSenderId: row.lastSenderId,
          unreadCount: 0
        };
      }).sort((a, b) => {
        const dateDiff = new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime();
        if (dateDiff !== 0) return dateDiff;
        return b.userId - a.userId;
      })
    };
  }
  const conversationMap = /* @__PURE__ */ new Map();
  for (const message of messages != null ? messages : []) {
    const otherId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
    const current = (_b = conversationMap.get(otherId)) != null ? _b : {
      userId: otherId,
      lastMessage: "",
      lastAt: "",
      lastSenderId: user.id,
      lastId: 0,
      unreadCount: 0,
      matchedSearch: false
    };
    current.lastMessage = message.content;
    current.lastAt = message.created_at;
    current.lastSenderId = message.sender_id;
    current.lastId = message.id;
    if (search && message.content.toLowerCase().includes(search)) {
      current.matchedSearch = true;
    }
    if (message.sender_id === otherId && message.recipient_id === user.id && message.read_at === null) {
      current.unreadCount += 1;
    }
    conversationMap.set(otherId, current);
  }
  const rows = [...conversationMap.values()];
  if (!rows.length) return { conversations: [] };
  const otherIds = rows.map((row) => row.userId);
  const { data: users, error: usersError } = await supabase.from("users").select("id, pseudo, bio").in("id", otherIds).returns();
  if (usersError) failSupabase(usersError, "Impossible de charger les membres.");
  const userById = new Map((users != null ? users : []).map((row) => [row.id, row]));
  const filteredRows = search ? rows.filter((row) => {
    var _a2, _b2;
    const profile = userById.get(row.userId);
    return row.matchedSearch || ((_a2 = profile == null ? void 0 : profile.pseudo) != null ? _a2 : "").toLowerCase().includes(search) || ((_b2 = profile == null ? void 0 : profile.bio) != null ? _b2 : "").toLowerCase().includes(search);
  }) : rows;
  if (!filteredRows.length) return { conversations: [] };
  const avatarByUser = await getUsersAvatarUrls(filteredRows.map((row) => row.userId));
  return {
    conversations: filteredRows.map((row) => {
      var _a2, _b2, _c;
      const profile = userById.get(row.userId);
      return {
        userId: row.userId,
        pseudo: (_a2 = profile == null ? void 0 : profile.pseudo) != null ? _a2 : "Membre",
        bio: (_b2 = profile == null ? void 0 : profile.bio) != null ? _b2 : "",
        avatarUrl: (_c = avatarByUser.get(row.userId)) != null ? _c : null,
        lastMessage: row.lastMessage,
        lastAt: row.lastAt,
        lastSenderId: row.lastSenderId,
        unreadCount: row.unreadCount,
        lastId: row.lastId
      };
    }).sort((a, b) => {
      const dateDiff = new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime();
      if (dateDiff !== 0) return dateDiff;
      return b.lastId - a.lastId;
    }).map(({ lastId: _lastId, ...conversation }) => conversation)
  };
});

export { conversations_get as default };
//# sourceMappingURL=conversations.get.mjs.map
