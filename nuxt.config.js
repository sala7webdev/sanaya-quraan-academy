import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-09-16',

  modules: ['@nuxt/icon', 'nuxt-auth-utils'],

  // Icons are bundled into the app so they also work offline.
  icon: { clientBundle: { scan: true } },

  components: [{ path: '~/components', pathPrefix: false }],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()]
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'ar',
        dir: 'rtl'
      },
      title: 'سنـايا أكاديمي — أكاديمية قرآن أونلاين لكل الأعمار',
      meta: [
        {
          name: 'description',
          content:
            'أكاديمية قرآن أونلاين لكل الأعمار، تركّز على الحفظ المتقن بأسلوب يناسب كل مرحلة عمرية، على يد معلمين ومعلمات بإجازات متعددة.'
        },
        { name: 'theme-color', content: '#0f4c3a' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'سنـايا أكاديمي — أكاديمية قرآن أونلاين لكل الأعمار' },
        {
          property: 'og:description',
          content:
            'رحلة مع القرآن لكل أفراد الأسرة. جلسات أونلاين عبر Zoom أو Google Meet، والتواصل يبدأ عبر واتساب.'
        },
        { property: 'og:locale', content: 'ar_AR' },
        { property: 'og:image', content: 'https://sanaya.academy/images/og.jpg' },
        { name: 'twitter:card', content: 'summary' }
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
        { rel: 'icon', type: 'image/png', href: '/images/emblem.png' },
        {
          rel: 'canonical',
          href: 'https://sanaya.academy/'
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
          crossorigin: ''
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: ''
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap'
        }
      ],
      noscript: [
        {
          innerHTML:
            '.reveal{opacity:1!important;transform:none!important;filter:none!important;transition:none!important;transition-delay:0ms!important}'
        }
      ]
    }
  },

  runtimeConfig: {
    databaseUrl: '',
    adminKey: '',
    vapidPrivateKey: '',
    vapidSubject: 'mailto:admin@sanaya.academy',
    public: {
      vapidPublicKey: '',
      whatsappNumber: ''
    }
  }
})