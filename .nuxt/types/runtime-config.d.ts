import { RuntimeConfig as UserRuntimeConfig } from 'nuxt/schema'
interface SharedRuntimeConfig {
  appSecret: string,
  app: {
    buildId: string,
    baseURL: string,
    buildAssetsDir: string,
    cdnURL: string,
  },
  supabaseUrl: string,
  supabaseSecretKey: string,
  supabasePublishableKey: string,
  supabaseBucket: string,
  resendApiKey: string,
  mailFrom: string,
  appUrl: string,
}
interface SharedPublicRuntimeConfig {}
declare module 'nuxt/schema' {
  interface RuntimeConfig extends SharedRuntimeConfig {}
  interface PublicRuntimeConfig extends SharedPublicRuntimeConfig {}
}
declare module '@nuxt/schema' {
  interface RuntimeConfig extends SharedRuntimeConfig {}
  interface PublicRuntimeConfig extends SharedPublicRuntimeConfig {}
}
declare module 'vue' {
        interface ComponentCustomProperties {
          $config: UserRuntimeConfig
        }
      }