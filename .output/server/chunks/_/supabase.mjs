import { f as createError, u as useRuntimeConfig } from '../nitro/nitro.mjs';
import { createClient } from '@supabase/supabase-js';

function apiError(statusCode, message) {
  return createError({
    statusCode,
    statusMessage: message,
    message,
    data: { message }
  });
}
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw apiError(404, "Ressource introuvable.");
  }
  return id;
}

function failSupabase(error, fallback, conflict) {
  var _a, _b;
  console.error("[supabase]", (_a = error == null ? void 0 : error.code) != null ? _a : "", (_b = error == null ? void 0 : error.message) != null ? _b : "");
  if ((error == null ? void 0 : error.code) === "23505") {
    throw apiError(409, conflict || fallback);
  }
  throw apiError(500, fallback);
}
function unwrap(result, fallback, conflict) {
  if (result.error) failSupabase(result.error, fallback, conflict);
  return result.data;
}

let client = null;
function supabaseConfig() {
  const config = useRuntimeConfig();
  const url = String(config.supabaseUrl || "").replace(/\/$/, "");
  const secretKey = String(config.supabaseSecretKey || "");
  const bucket = String(config.supabaseBucket || "roddo-archives");
  return { url, secretKey, bucket, configured: Boolean(url && secretKey) };
}
function useSupabase() {
  if (client) return client;
  const { url, secretKey, configured } = supabaseConfig();
  if (!configured) {
    throw apiError(500, "Configuration Supabase manquante c\xF4t\xE9 serveur.");
  }
  client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  return client;
}

export { apiError as a, unwrap as b, failSupabase as f, parseId as p, supabaseConfig as s, useSupabase as u };
//# sourceMappingURL=supabase.mjs.map
