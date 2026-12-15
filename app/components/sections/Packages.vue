<script setup>
import { packages } from '~/data/content'

const { whatsappLink } = useWhatsApp()
const message = (pkg) => `السلام عليكم، أريد الاستفسار عن برنامج «${pkg.name}».`
</script>

<template>
  <section id="packages" class="relative overflow-hidden bg-sand-50 py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-5 sm:px-8">
      <UiReveal class="text-center">
        <h2 class="text-3xl font-bold text-green-700 sm:text-4xl">بستانك القرآني</h2>
        <p class="mt-4 text-ink-soft">اختر البرنامج الذي يناسبك، من أول حرف إلى الحفظ المتقن.</p>
      </UiReveal>

      <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <UiReveal
          v-for="(pkg, i) in packages"
          :key="pkg.name"
          variant="zoom"
          :delay="i * 120">
          <article
            class="sanaya-arch sanaya-frame flex h-full flex-col items-center border-2 px-6 pb-8 text-center transition-transform duration-300 ease-calm hover:-translate-y-2"
            :class="[
              'pt-14',
              pkg.featured ? 'sanaya-glow text-sand-50 shadow-lifted' : '',
              !pkg.featured ? 'border-gold-200 bg-white text-green-700 shadow-soft' : ''
            ]">
            <span class="flex h-14 w-14 items-center justify-center rounded-full bg-gold-100 text-gold-500">
              <Icon :name="pkg.icon" class="h-7 w-7" aria-hidden="true" />
            </span>
            <p v-if="pkg.featured" class="mt-3 rounded-full bg-gold-300 px-3 py-1 text-xs font-bold text-green-800">الأكثر اختيارًا</p>
            <h3 class="mt-3 text-2xl font-bold">{{ pkg.name }}</h3>
            <p class="mt-1 text-sm opacity-75">{{ pkg.hint }}</p>
            <p class="mt-5">
              <span class="text-4xl font-bold"><CountUp :value="pkg.egp" /></span>
              <span class="text-sm opacity-75"> ج.م / شهريًا</span>
            </p>
            <p class="mt-3 border-t border-gold-300/50 pt-3 text-sm">{{ pkg.lessons }} حصص · {{ pkg.minutes }} دقيقة</p>
            <div class="mt-auto pt-6">
              <a
                :href="whatsappLink(message(pkg))"
                target="_blank"
                rel="noopener noreferrer"
                class="sanaya-focus inline-block rounded-full border border-gold-300 bg-sand-50 px-6 py-2.5 text-sm font-semibold text-green-700 hover:bg-white">
                اشترك الآن
              </a>
            </div>
          </article>
        </UiReveal>
      </div>
      <p class="mt-8 text-center text-sm text-ink-muted">خصم الأسرة: 10% للفرد الثاني و15% من الفرد الثالث.</p>
    </div>
  </section>
</template>
