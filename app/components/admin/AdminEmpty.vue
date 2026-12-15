<script setup>
defineProps({
  icon: { type: String, required: true },
  title: { type: String, required: true },
  text: { type: String, default: '' }
})
</script>

<template>
  <div class="flex flex-col items-center px-6 py-10 text-center">
    <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-500">
      <Icon :name="icon" class="h-6 w-6" aria-hidden="true" />
    </span>
    <p class="mt-3 font-bold text-stone-800">{{ title }}</p>
    <p v-if="text" class="mt-1 max-w-xs text-sm text-stone-500">{{ text }}</p>
    <div class="mt-4 empty:hidden"><slot /></div>
  </div>
</template>
