<script setup>
const progress = ref(0)

function update() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(window.scrollY / max, 1) : 0
}

onMounted(() => {
  update()
  window.addEventListener('scroll', update, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', update))
</script>

<template>
  <div aria-hidden="true" class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1">
    <div class="h-full origin-right bg-gold-300" :style="{ transform: `scaleX(${progress})` }" />
  </div>
</template>
