<script setup>
const props = defineProps({ value: { type: Number, required: true } })

// Server and no-JS output show the real price; counting starts only in the browser.
const shown = ref(props.value)
const root = ref(null)
let frame = 0

function run(from) {
  cancelAnimationFrame(frame)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = props.value
    return
  }
  const start = performance.now()
  const step = (now) => {
    const t = Math.min((now - start) / 900, 1)
    shown.value = Math.round(from + (props.value - from) * (1 - (1 - t) ** 3))
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

const { activate, stop } = useScrollReveal(root, { threshold: 0.6, onVisible: () => run(0) })
onMounted(() => activate())
watch(() => props.value, (_, old) => run(old))
onBeforeUnmount(() => {
  stop()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <span ref="root">{{ shown }}</span>
</template>
