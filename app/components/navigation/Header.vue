<script setup>
import { navLinks } from '~/data/content'

const { isPast: scrolled } = useScrollPast(24)
const open = ref(false)
const { loggedIn, session } = useUserSession()
const route = useRoute()
const account = computed(() =>
  session.value?.teacher
    ? { to: '/teacher', label: 'حصصي' }
    : loggedIn.value ? { to: '/account', label: 'حسابي' } : { to: '/login', label: 'دخول' }
)

function closeMobileNav() {
  open.value = false
}

const onKey = (event) => event.key === 'Escape' && closeMobileNav()
const onResize = () => window.innerWidth >= 1024 && closeMobileNav()

// The page behind the full-screen menu must not scroll.
watch(open, (value) => {
  document.documentElement.style.overflow = value ? 'hidden' : ''
})
watch(() => route.fullPath, closeMobileNav)
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-200 ease-calm"
    :class="scrolled || open ? 'bg-sand-50/95 backdrop-blur-md shadow-soft py-2' : 'bg-sand-50 py-3'">
    <div class="mx-auto flex max-w-7xl items-center gap-6 px-5 sm:px-8">
      <a href="/#hero" class="sanaya-focus flex shrink-0 items-center gap-3">
        <img src="/images/emblem.png" alt="" class="h-11 w-11 object-contain" />
        <span class="flex flex-col leading-none">
          <span class="text-lg font-bold text-green-700">سنـايا أكاديمي</span>
          <span class="mt-1 text-[10px] font-medium tracking-[0.18em] text-ink-muted">
            SANAYA ACADEMY
          </span>
        </span>
      </a>

      <nav aria-label="التنقل الرئيسي" class="hidden flex-1 justify-center lg:flex">
        <ul class="flex items-center gap-1">
          <li v-for="link in navLinks" :key="link.href">
            <a
              :href="`/${link.href}`"
              class="sanaya-focus block rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 ease-calm hover:bg-sage-100 hover:text-green-700">
              {{ link.label }}
            </a>
          </li>
        </ul>
      </nav>

      <div class="ms-auto hidden items-center gap-3 lg:flex">
        <NuxtLink :to="account.to" class="sanaya-focus rounded-full border border-green-200 px-5 py-2 text-sm font-semibold text-green-700 hover:bg-sage-100">
          {{ account.label }}
        </NuxtLink>
        <WhatsAppCta label="ابدأ رحلتك" variant="compact" :show-icon="false" />
      </div>

      <div class="ms-auto flex items-center gap-2 lg:hidden">
        <WhatsAppCta
          label="ابدأ"
          variant="compact"
          :show-icon="false"
          class="hidden sm:inline-flex" />

        <button
          type="button"
          :aria-expanded="open"
          aria-controls="mobile-nav"
          :aria-label="open ? 'إغلاق القائمة' : 'فتح القائمة'"
          class="sanaya-focus flex h-11 w-11 items-center justify-center rounded-2xl border border-sage-200 bg-sand-50 text-green-700 transition-colors duration-150 ease-calm hover:bg-sage-100"
          @click="open = !open">
          <Icon :name="open ? 'lucide:x' : 'lucide:menu'" class="h-5 w-5" />
        </button>
      </div>
    </div>

  </header>

  <!-- Outside the header: its blur effect would trap a fixed child inside it. -->
  <Transition
    enter-active-class="transition duration-300 ease-calm"
    enter-from-class="opacity-0 -translate-y-4"
    leave-active-class="transition duration-200"
    leave-to-class="opacity-0 -translate-y-4">
    <nav
      v-if="open"
      id="mobile-nav"
      aria-label="التنقل على الجوال"
      class="fixed inset-0 z-40 flex h-dvh flex-col overflow-y-auto bg-green-700 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24 text-sand-50 lg:hidden">
      <div aria-hidden="true" class="sanaya-texture pointer-events-none absolute inset-0 opacity-30" />
      <ul class="relative flex flex-1 flex-col justify-center gap-1 text-center">
        <li v-for="link in navLinks" :key="link.href" class="border-b border-gold-300/25 last:border-0">
          <a :href="`/${link.href}`" class="sanaya-focus block py-4 text-xl font-semibold" @click="closeMobileNav">
            {{ link.label }}
          </a>
        </li>
      </ul>
      <div class="relative mt-6 flex flex-col gap-3">
        <NuxtLink :to="account.to" class="sanaya-focus rounded-full border border-gold-300 py-3.5 text-center font-semibold text-gold-200" @click="closeMobileNav">
          {{ account.label }}
        </NuxtLink>
        <WhatsAppCta label="ابدأ رحلتك مع القرآن" variant="ivory" />
      </div>
    </nav>
  </Transition>
</template>