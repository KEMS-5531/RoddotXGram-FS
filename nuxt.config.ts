import tailwindcss from '@tailwindcss/vite'

const themeInitScript = `(function(){try{var t=JSON.parse(localStorage.getItem('roddo-theme')||'null');var allowed=['ardoise','ocean','foret','prune'];var p=t&&allowed.indexOf(t.palette)>=0?t.palette:'ardoise';var m=t&&(t.mode==='light'||t.mode==='dark')?t.mode:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme','roddo-'+p+'-'+m);}catch(e){}})();`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  runtimeConfig: {
    // Renseignez ces valeurs via les variables d'environnement NUXT_* (runtime),
    // locales dans .env et distantes dans Cloudflare Workers.
    supabaseUrl: '',
    supabaseSecretKey: '',
    supabasePublishableKey: '',
    supabaseBucket: 'roddo-archives',
    resendApiKey: '',
    brevoApiKey: '',
    mailFrom: '',
    appUrl: ''
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()]
  },
  app: {
    head: {
      title: 'Roddotxgram — Étudier ensemble',
      htmlAttrs: { lang: 'fr' },
      meta: [
        {
          name: 'description',
          content:
            "Roddotxgram, plateforme d'études généraliste : tous les sujets, avec une orientation vers l'informatique et le numérique, une communauté d'entraide et des messages privés."
        },
        { name: 'theme-color', content: '#F4EFE3' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: [{ innerHTML: themeInitScript, tagPosition: 'head' }]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  }
})
