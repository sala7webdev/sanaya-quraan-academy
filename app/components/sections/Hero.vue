<script setup>
import { PRIMARY_CTA, SECONDARY_CTA } from '~/data/content'
</script>

<template>
  <section id="hero" class="sanaya-wave-bottom overflow-hidden bg-green-700 pt-28 pb-16 text-sand-50 lg:pt-36 lg:pb-24">
    <div aria-hidden="true" class="sanaya-texture sanaya-drift pointer-events-none absolute inset-0 opacity-50" />

    <div class="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div class="text-center lg:text-right">
        <UiReveal>
          <Ayah verse="tarteel" tone="dark" class="lg:!items-start" />
        </UiReveal>
        <UiReveal :delay="100">
          <h1 class="mt-8 text-[2.1rem] font-bold leading-[1.45] sm:text-5xl sm:leading-[1.35]">
            تعلّم القرآن على يد معلمين ومعلمات
            <span class="text-gold-300">بإجازات متعددة</span>
          </h1>
        </UiReveal>
        <UiReveal :delay="180">
          <p class="mx-auto mt-6 max-w-xl text-base leading-[1.95] text-sand-100/85 sm:text-lg lg:mx-0">
            حلقات أونلاين للأطفال والكبار، رجالًا ونساءً: قراءة صحيحة، وتجويد، وحفظ متقن، وصولًا إلى الإجازة.
          </p>
        </UiReveal>
        <UiReveal :delay="260">
          <div class="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <WhatsAppCta :label="PRIMARY_CTA" variant="ivory" />
            <a
              href="#packages"
              class="sanaya-focus inline-flex items-center justify-center gap-2 rounded-full border border-gold-300/60 px-7 py-4 font-semibold text-gold-200 transition-colors hover:bg-white/10">
              {{ SECONDARY_CTA }}
            </a>
          </div>
        </UiReveal>
      </div>

      <UiReveal variant="scale" :delay="300">
        <div class="sanaya-float sanaya-arch mx-auto max-w-sm border border-gold-300/70 p-3">
          <div class="sanaya-arch bg-sand-50 px-6 pb-8 pt-16 text-center text-green-700">
            <img
              src="/images/emblem.webp"
              width="515"
              height="547"
              alt="شعار سنايا: شمس تشرق من مصحف داخل محراب"
              class="mx-auto w-full max-w-[17rem]"
              fetchpriority="high" />
            <p class="mt-4 text-2xl font-bold">سنـايا أكاديمي</p>
            <p class="mt-1 text-sm text-ink-muted">Sanaya Academy</p>
          </div>
        </div>
      </UiReveal>
    </div>
  </section>
</template>
