<script setup>
defineProps({
  name: { type: String, required: true },
  tone: { type: String, default: 'bg-gold-100 text-gold-500' },
  size: { type: String, default: 'h-10 w-10 text-sm' }
})
</script>

<template>
  <span class="inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-white" :class="[tone, size]" aria-hidden="true">
    {{ initials(name) }}
  </span>
</template>
