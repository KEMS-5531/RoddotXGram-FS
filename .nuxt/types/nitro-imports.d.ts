declare global {
  const AVATAR_COOLDOWN_MS: typeof import('../../server/utils/profileAvatar').AVATAR_COOLDOWN_MS
  const AVATAR_KIND: typeof import('../../server/utils/profileAvatar').AVATAR_KIND
  const AVATAR_MONTHLY_LIMIT: typeof import('../../server/utils/profileAvatar').AVATAR_MONTHLY_LIMIT
  const H3Error: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').H3Error
  const H3Event: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').H3Event
  const ITEM_KINDS: typeof import('../../server/utils/lessons').ITEM_KINDS
  const PASSWORD_RESET_KIND: typeof import('../../server/utils/passwordReset').PASSWORD_RESET_KIND
  const SECTION_CATEGORIES: typeof import('../../server/utils/validation').SECTION_CATEGORIES
  const SESSION_COOKIE: typeof import('../../server/utils/auth').SESSION_COOKIE
  const STUDY_DOMAINS: typeof import('../../server/utils/validation').STUDY_DOMAINS
  const STUDY_LEVELS: typeof import('../../server/utils/validation').STUDY_LEVELS
  const __buildAssetsURL: typeof import('../../node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/paths').buildAssetsURL
  const __publicAssetsURL: typeof import('../../node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/paths').publicAssetsURL
  const apiError: typeof import('../../server/utils/http').apiError
  const appBaseUrl: typeof import('../../server/utils/mail').appBaseUrl
  const appendCorsHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendCorsHeaders
  const appendCorsPreflightHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendCorsPreflightHeaders
  const appendHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendHeader
  const appendHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendHeaders
  const appendResponseHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendResponseHeader
  const appendResponseHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').appendResponseHeaders
  const assertMethod: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').assertMethod
  const avatarPublicUrl: typeof import('../../server/utils/profileAvatar').avatarPublicUrl
  const cachedEventHandler: typeof import('../../node_modules/nitropack/dist/runtime/internal/cache').cachedEventHandler
  const cachedFunction: typeof import('../../node_modules/nitropack/dist/runtime/internal/cache').cachedFunction
  const callNodeListener: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').callNodeListener
  const cleanMultiline: typeof import('../../server/utils/validation').cleanMultiline
  const cleanText: typeof import('../../server/utils/validation').cleanText
  const clearResponseHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').clearResponseHeaders
  const clearSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').clearSession
  const createApp: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createApp
  const createAppEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createAppEventHandler
  const createError: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createError
  const createEvent: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createEvent
  const createEventStream: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createEventStream
  const createRouter: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').createRouter
  const createSession: typeof import('../../server/utils/auth').createSession
  const defaultContentType: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defaultContentType
  const defineAppConfig: typeof import('../../node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/config').defineAppConfig
  const defineCachedEventHandler: typeof import('../../node_modules/nitropack/dist/runtime/internal/cache').defineCachedEventHandler
  const defineCachedFunction: typeof import('../../node_modules/nitropack/dist/runtime/internal/cache').defineCachedFunction
  const defineEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineEventHandler
  const defineLazyEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineLazyEventHandler
  const defineNitroErrorHandler: typeof import('../../node_modules/nitropack/dist/runtime/internal/error/utils').defineNitroErrorHandler
  const defineNitroPlugin: typeof import('../../node_modules/nitropack/dist/runtime/internal/plugin').defineNitroPlugin
  const defineNodeListener: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineNodeListener
  const defineNodeMiddleware: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineNodeMiddleware
  const defineRenderHandler: typeof import('../../node_modules/nitropack/dist/runtime/internal/renderer').defineRenderHandler
  const defineRequestMiddleware: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineRequestMiddleware
  const defineResponseMiddleware: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineResponseMiddleware
  const defineRouteMeta: typeof import('../../node_modules/nitropack/dist/runtime/internal/meta').defineRouteMeta
  const defineTask: typeof import('../../node_modules/nitropack/dist/runtime/internal/task').defineTask
  const defineWebSocket: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineWebSocket
  const defineWebSocketHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').defineWebSocketHandler
  const deleteAvatarObject: typeof import('../../server/utils/profileAvatar').deleteAvatarObject
  const deleteCookie: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').deleteCookie
  const deleteUserAccount: typeof import('../../server/utils/account').deleteUserAccount
  const destroySession: typeof import('../../server/utils/auth').destroySession
  const dynamicEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').dynamicEventHandler
  const embeddableUrl: typeof import('../../server/utils/lessons').embeddableUrl
  const eventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').eventHandler
  const failSupabase: typeof import('../../server/utils/db').failSupabase
  const fetchWithEvent: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').fetchWithEvent
  const fromNodeMiddleware: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').fromNodeMiddleware
  const fromPlainHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').fromPlainHandler
  const fromWebHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').fromWebHandler
  const getAvatarQuota: typeof import('../../server/utils/profileAvatar').getAvatarQuota
  const getCookie: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getCookie
  const getHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getHeader
  const getHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getHeaders
  const getLessonDetail: typeof import('../../server/utils/lessons').getLessonDetail
  const getMethod: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getMethod
  const getProxyRequestHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getProxyRequestHeaders
  const getQuery: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getQuery
  const getRequestFingerprint: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestFingerprint
  const getRequestHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestHeader
  const getRequestHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestHeaders
  const getRequestHost: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestHost
  const getRequestIP: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestIP
  const getRequestPath: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestPath
  const getRequestProtocol: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestProtocol
  const getRequestURL: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestURL
  const getRequestWebStream: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRequestWebStream
  const getResponseHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getResponseHeader
  const getResponseHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getResponseHeaders
  const getResponseStatus: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getResponseStatus
  const getResponseStatusText: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getResponseStatusText
  const getRouteRules: typeof import('../../node_modules/nitropack/dist/runtime/internal/route-rules').getRouteRules
  const getRouterParam: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRouterParam
  const getRouterParams: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getRouterParams
  const getSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getSession
  const getSessionUser: typeof import('../../server/utils/auth').getSessionUser
  const getUserAvatarPath: typeof import('../../server/utils/profileAvatar').getUserAvatarPath
  const getUserAvatarUrl: typeof import('../../server/utils/profileAvatar').getUserAvatarUrl
  const getUsersAvatarUrls: typeof import('../../server/utils/profileAvatar').getUsersAvatarUrls
  const getValidatedQuery: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getValidatedQuery
  const getValidatedRouterParams: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').getValidatedRouterParams
  const handleCacheHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').handleCacheHeaders
  const handleCors: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').handleCors
  const hashPassword: typeof import('../../server/utils/password').hashPassword
  const isAdminUser: typeof import('../../server/utils/lessons').isAdminUser
  const isCorsOriginAllowed: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isCorsOriginAllowed
  const isEmailVerified: typeof import('../../server/utils/emailVerification').isEmailVerified
  const isError: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isError
  const isEvent: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isEvent
  const isEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isEventHandler
  const isMethod: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isMethod
  const isPreflightRequest: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isPreflightRequest
  const isStream: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isStream
  const isValidEmail: typeof import('../../server/utils/validation').isValidEmail
  const isValidPseudo: typeof import('../../server/utils/validation').isValidPseudo
  const isWebResponse: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').isWebResponse
  const lazyEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').lazyEventHandler
  const listLessons: typeof import('../../server/utils/lessons').listLessons
  const logActivity: typeof import('../../server/utils/lessons').logActivity
  const mailConfig: typeof import('../../server/utils/mail').mailConfig
  const mapLessonRow: typeof import('../../server/utils/lessons').mapLessonRow
  const nextPosition: typeof import('../../server/utils/lessons').nextPosition
  const nitroPlugin: typeof import('../../node_modules/nitropack/dist/runtime/internal/plugin').nitroPlugin
  const normalizeRichContent: typeof import('../../server/utils/validation').normalizeRichContent
  const parseCookies: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').parseCookies
  const parseId: typeof import('../../server/utils/http').parseId
  const promisifyNodeListener: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').promisifyNodeListener
  const proxyRequest: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').proxyRequest
  const publicUser: typeof import('../../server/utils/auth').publicUser
  const readBody: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').readBody
  const readFormData: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').readFormData
  const readMultipartFormData: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').readMultipartFormData
  const readRawBody: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').readRawBody
  const readValidatedBody: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').readValidatedBody
  const removeResponseHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').removeResponseHeader
  const requestPasswordReset: typeof import('../../server/utils/passwordReset').requestPasswordReset
  const requireAdmin: typeof import('../../server/utils/admin').requireAdmin
  const requireContributor: typeof import('../../server/utils/lessons').requireContributor
  const requireLesson: typeof import('../../server/utils/lessons').requireLesson
  const requireOwner: typeof import('../../server/utils/lessons').requireOwner
  const requireUser: typeof import('../../server/utils/auth').requireUser
  const requireVerifiedEmail: typeof import('../../server/utils/emailVerification').requireVerifiedEmail
  const resetPasswordWithCode: typeof import('../../server/utils/passwordReset').resetPasswordWithCode
  const resolveLessonId: typeof import('../../server/utils/lessons').resolveLessonId
  const runTask: typeof import('../../node_modules/nitropack/dist/runtime/internal/task').runTask
  const sanitizeHtml: typeof import('../../server/utils/validation').sanitizeHtml
  const sanitizeStatusCode: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sanitizeStatusCode
  const sanitizeStatusMessage: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sanitizeStatusMessage
  const sealSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sealSession
  const send: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').send
  const sendError: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendError
  const sendIterable: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendIterable
  const sendNoContent: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendNoContent
  const sendProxy: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendProxy
  const sendRedirect: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendRedirect
  const sendStream: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendStream
  const sendTransactionalEmail: typeof import('../../server/utils/mail').sendTransactionalEmail
  const sendVerificationEmail: typeof import('../../server/utils/emailVerification').sendVerificationEmail
  const sendWebResponse: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').sendWebResponse
  const serveStatic: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').serveStatic
  const setCookie: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setCookie
  const setHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setHeader
  const setHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setHeaders
  const setResponseHeader: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setResponseHeader
  const setResponseHeaders: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setResponseHeaders
  const setResponseStatus: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').setResponseStatus
  const slugify: typeof import('../../server/utils/validation').slugify
  const splitCookiesString: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').splitCookiesString
  const supabaseConfig: typeof import('../../server/utils/supabase').supabaseConfig
  const toEventHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').toEventHandler
  const toNodeListener: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').toNodeListener
  const toPlainHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').toPlainHandler
  const toWebHandler: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').toWebHandler
  const toWebRequest: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').toWebRequest
  const uniqueLessonSlug: typeof import('../../server/utils/lessons').uniqueLessonSlug
  const unsealSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').unsealSession
  const unwrap: typeof import('../../server/utils/db').unwrap
  const updateSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').updateSession
  const useAppConfig: typeof import('../../node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/app-config').useAppConfig
  const useBase: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').useBase
  const useEvent: typeof import('../../node_modules/nitropack/dist/runtime/internal/context').useEvent
  const useNitroApp: typeof import('../../node_modules/nitropack/dist/runtime/internal/app').useNitroApp
  const useRuntimeConfig: typeof import('../../node_modules/nitropack/dist/runtime/internal/config').useRuntimeConfig
  const useSession: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').useSession
  const useStorage: typeof import('../../node_modules/nitropack/dist/runtime/internal/storage').useStorage
  const useSupabase: typeof import('../../server/utils/supabase').useSupabase
  const verifyEmailToken: typeof import('../../server/utils/emailVerification').verifyEmailToken
  const verifyPassword: typeof import('../../server/utils/password').verifyPassword
  const writeEarlyHints: typeof import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index').writeEarlyHints
}
// for type re-export
declare global {
  // @ts-ignore
  export type { EventHandler, EventHandlerRequest, EventHandlerResponse, EventHandlerObject, H3EventContext } from '../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index'
  // @ts-ignore
  import('../../node_modules/.pnpm/h3@1.15.11/node_modules/h3/dist/index')
  // @ts-ignore
  export type { SessionUser } from '../../server/utils/auth'
  // @ts-ignore
  import('../../server/utils/auth')
  // @ts-ignore
  export type { QueryError, QueryResult } from '../../server/utils/db'
  // @ts-ignore
  import('../../server/utils/db')
  // @ts-ignore
  export type { LessonRow, LessonListItem, LessonChapterDto, LessonRoadmapDto, LessonDocDto, LessonVideoDto, LessonArchiveDto, LessonDetail, ItemKind } from '../../server/utils/lessons'
  // @ts-ignore
  import('../../server/utils/lessons')
  // @ts-ignore
  export type { OutgoingMail } from '../../server/utils/mail'
  // @ts-ignore
  import('../../server/utils/mail')
  // @ts-ignore
  export type { AvatarQuota } from '../../server/utils/profileAvatar'
  // @ts-ignore
  import('../../server/utils/profileAvatar')
}
export { H3Event, H3Error, appendCorsHeaders, appendCorsPreflightHeaders, appendHeader, appendHeaders, appendResponseHeader, appendResponseHeaders, assertMethod, callNodeListener, clearResponseHeaders, clearSession, createApp, createAppEventHandler, createError, createEvent, createEventStream, createRouter, defaultContentType, defineEventHandler, defineLazyEventHandler, defineNodeListener, defineNodeMiddleware, defineRequestMiddleware, defineResponseMiddleware, defineWebSocket, defineWebSocketHandler, deleteCookie, dynamicEventHandler, eventHandler, fetchWithEvent, fromNodeMiddleware, fromPlainHandler, fromWebHandler, getCookie, getHeader, getHeaders, getMethod, getProxyRequestHeaders, getQuery, getRequestFingerprint, getRequestHeader, getRequestHeaders, getRequestHost, getRequestIP, getRequestPath, getRequestProtocol, getRequestURL, getRequestWebStream, getResponseHeader, getResponseHeaders, getResponseStatus, getResponseStatusText, getRouterParam, getRouterParams, getSession, getValidatedQuery, getValidatedRouterParams, handleCacheHeaders, handleCors, isCorsOriginAllowed, isError, isEvent, isEventHandler, isMethod, isPreflightRequest, isStream, isWebResponse, lazyEventHandler, parseCookies, promisifyNodeListener, proxyRequest, readBody, readFormData, readMultipartFormData, readRawBody, readValidatedBody, removeResponseHeader, sanitizeStatusCode, sanitizeStatusMessage, sealSession, send, sendError, sendIterable, sendNoContent, sendProxy, sendRedirect, sendStream, sendWebResponse, serveStatic, setCookie, setHeader, setHeaders, setResponseHeader, setResponseHeaders, setResponseStatus, splitCookiesString, toEventHandler, toNodeListener, toPlainHandler, toWebHandler, toWebRequest, unsealSession, updateSession, useBase, useSession, writeEarlyHints } from 'h3';
export { useNitroApp } from 'nitropack/runtime/internal/app';
export { useRuntimeConfig } from 'nitropack/runtime/internal/config';
export { defineNitroPlugin, nitroPlugin } from 'nitropack/runtime/internal/plugin';
export { defineCachedFunction, defineCachedEventHandler, cachedFunction, cachedEventHandler } from 'nitropack/runtime/internal/cache';
export { useStorage } from 'nitropack/runtime/internal/storage';
export { defineRenderHandler } from 'nitropack/runtime/internal/renderer';
export { defineRouteMeta } from 'nitropack/runtime/internal/meta';
export { getRouteRules } from 'nitropack/runtime/internal/route-rules';
export { useEvent } from 'nitropack/runtime/internal/context';
export { defineTask, runTask } from 'nitropack/runtime/internal/task';
export { defineNitroErrorHandler } from 'nitropack/runtime/internal/error/utils';
export { buildAssetsURL as __buildAssetsURL, publicAssetsURL as __publicAssetsURL } from '/home/kems/Disques/GITK/node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/paths';
export { defineAppConfig } from '/home/kems/Disques/GITK/node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/config';
export { useAppConfig } from '/home/kems/Disques/GITK/node_modules/.pnpm/@nuxt+nitro-server@4.7.1_82053a1579faf97e1dd699da94c3e4b0/node_modules/@nuxt/nitro-server/dist/runtime/utils/app-config';
export { deleteUserAccount } from '/home/kems/Disques/GITK/server/utils/account';
export { requireAdmin } from '/home/kems/Disques/GITK/server/utils/admin';
export { SESSION_COOKIE, createSession, destroySession, getSessionUser, requireUser, publicUser } from '/home/kems/Disques/GITK/server/utils/auth';
export { failSupabase, unwrap } from '/home/kems/Disques/GITK/server/utils/db';
export { isEmailVerified, sendVerificationEmail, verifyEmailToken, requireVerifiedEmail } from '/home/kems/Disques/GITK/server/utils/emailVerification';
export { apiError, parseId } from '/home/kems/Disques/GITK/server/utils/http';
export { isAdminUser, uniqueLessonSlug, ITEM_KINDS, mapLessonRow, listLessons, getLessonDetail, logActivity, requireLesson, requireOwner, requireContributor, nextPosition, embeddableUrl, resolveLessonId } from '/home/kems/Disques/GITK/server/utils/lessons';
export { appBaseUrl, mailConfig, sendTransactionalEmail } from '/home/kems/Disques/GITK/server/utils/mail';
export { hashPassword, verifyPassword } from '/home/kems/Disques/GITK/server/utils/password';
export { PASSWORD_RESET_KIND, requestPasswordReset, resetPasswordWithCode } from '/home/kems/Disques/GITK/server/utils/passwordReset';
export { AVATAR_KIND, AVATAR_MONTHLY_LIMIT, AVATAR_COOLDOWN_MS, avatarPublicUrl, getUserAvatarPath, getUserAvatarUrl, getUsersAvatarUrls, getAvatarQuota, deleteAvatarObject } from '/home/kems/Disques/GITK/server/utils/profileAvatar';
export { supabaseConfig, useSupabase } from '/home/kems/Disques/GITK/server/utils/supabase';
export { SECTION_CATEGORIES, STUDY_DOMAINS, STUDY_LEVELS, isValidPseudo, isValidEmail, cleanText, cleanMultiline, slugify, sanitizeHtml, normalizeRichContent } from '/home/kems/Disques/GITK/server/utils/validation';