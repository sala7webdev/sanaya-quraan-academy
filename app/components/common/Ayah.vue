<script setup>
import { verses } from '~/data/verses'

const props = defineProps({
  verse: { type: String, required: true },
  tone: { type: String, default: 'light' }
})

const item = computed(() => verses[props.verse])
const number = computed(() => item.value.ayah.toLocaleString('ar-EG'))
</script>

<template>
  <figure class="flex flex-col items-center gap-1">
    <blockquote>
      <p lang="ar" class="sanaya-ayah text-2xl sm:text-3xl" :class="tone === 'dark' ? 'text-gold-200' : 'text-green-700'">
        ﴿ {{ item.text }} ﴾
      </p>
    </blockquote>
    <figcaption class="text-xs" :class="tone === 'dark' ? 'text-sand-100/70' : 'text-ink-muted'">
      سورة {{ item.surah }} — الآية {{ number }}
    </figcaption>
  </figure>
</template>
