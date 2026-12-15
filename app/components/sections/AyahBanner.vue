<script setup>
defineProps({ verse: { type: String, required: true } })
</script>

<template>
  <section class="relative overflow-hidden border-y border-gold-200 bg-gold-50 py-14 text-center">
    <div aria-hidden="true" class="sanaya-texture sanaya-drift pointer-events-none absolute inset-0 opacity-40" />
    <UiReveal variant="blur" class="relative mx-auto max-w-4xl px-5">
      <span aria-hidden="true" class="sanaya-star mb-3 text-3xl text-gold-400">۞</span>
      <Ayah :verse="verse" />
    </UiReveal>
  </section>
</template>
