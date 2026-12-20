import { d as defineEventHandler, c as readMultipartFormData } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { s as supabaseConfig, a as apiError, u as useSupabase } from '../../../_/supabase.mjs';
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

const MAX_SIZE = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = /* @__PURE__ */ new Set([
  "pdf",
  "zip",
  "rar",
  "7z",
  "doc",
  "docx",
  "odt",
  "rtf",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "csv",
  "txt",
  "md",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "mp3",
  "m4a",
  "mp4",
  "webm",
  "mov"
]);
function safeBaseName(filename) {
  const base = filename.replace(/\.[^.]+$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return base || "fichier";
}
const upload_post = defineEventHandler(async (event) => {
  var _a, _b;
  const user = await requireUser(event);
  const isAdmin = user.role === "admin";
  const { bucket, configured } = supabaseConfig();
  if (!configured) {
    throw apiError(503, "Le stockage Supabase n\u2019est pas configur\xE9 sur le serveur.");
  }
  const parts = await readMultipartFormData(event);
  const filePart = parts == null ? void 0 : parts.find((part) => {
    var _a2;
    return part.name === "file" && part.filename && ((_a2 = part.data) == null ? void 0 : _a2.length);
  });
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, "Choisissez un fichier \xE0 importer.");
  }
  if (!isAdmin && filePart.data.length > MAX_SIZE) {
    throw apiError(413, "Fichier trop lourd : 20 Mo maximum.");
  }
  const originalName = filePart.filename;
  const ext = originalName.includes(".") ? (_b = (_a = originalName.split(".").pop()) == null ? void 0 : _a.toLowerCase()) != null ? _b : "" : "";
  if (!isAdmin && !ALLOWED_EXTENSIONS.has(ext)) {
    throw apiError(
      415,
      "Format de fichier non accept\xE9. Formats autoris\xE9s : PDF, ZIP, RAR, 7Z, DOC(X), ODT, RTF, PPT(X), XLS(X), CSV, TXT, MD, images, audio et vid\xE9o."
    );
  }
  const now = /* @__PURE__ */ new Date();
  const day = now.toISOString().slice(0, 10);
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
  const safeExt = (ext || "bin").replace(/[^a-z0-9]+/g, "");
  const objectPath = `archives/${day}/${unique}-${safeBaseName(originalName)}.${safeExt}`;
  const contentType = filePart.type || "application/octet-stream";
  const supabase = useSupabase();
  const { error } = await supabase.storage.from(bucket).upload(objectPath, filePart.data, {
    contentType,
    upsert: false,
    cacheControl: "31536000"
  });
  if (error) {
    if (/bucket/i.test(error.message)) {
      throw apiError(503, `Bucket Supabase \xAB ${bucket} \xBB introuvable. Cr\xE9ez-le ou ex\xE9cutez supabase/schema.sql.`);
    }
    throw apiError(502, `Import Supabase impossible : ${error.message}`);
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return {
    url: data.publicUrl,
    name: originalName,
    path: objectPath,
    size: filePart.data.length,
    type: contentType
  };
});

export { upload_post as default };
//# sourceMappingURL=upload.post.mjs.map
