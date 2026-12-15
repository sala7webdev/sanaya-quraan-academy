<script setup>
// Side panel on wide screens, bottom sheet on phones. Native <dialog> keeps focus inside.
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' }
})
const emit = defineEmits(['close'])
const dialog = ref(null)
onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    class="admin-drawer fixed m-0 mt-auto flex h-[92dvh] max-h-none w-full max-w-none flex-col overflow-hidden rounded-t-3xl bg-white p-0 text-stone-800 shadow-2xl backdrop:bg-green-800/40 backdrop:backdrop-blur-sm sm:inset-y-0 sm:start-auto sm:end-0 sm:h-dvh sm:w-[30rem] sm:rounded-none sm:rounded-s-3xl"
    :aria-label="title"
    @cancel.prevent="emit('close')"
    @click.self="emit('close')">
    <header class="flex items-start justify-between gap-3 border-b border-stone-100 px-6 py-4">
      <div>
        <h2 class="text-lg font-bold">{{ title }}</h2>
        <p v-if="subtitle" class="text-sm text-stone-500">{{ subtitle }}</p>
      </div>
      <button type="button" aria-label="إغلاق" :class="ui.icon" @click="emit('close')">
        <Icon name="lucide:x" class="h-5 w-5" />
      </button>
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto px-6 py-5"><slot /></div>
    <footer v-if="$slots.footer" class="border-t border-stone-100 bg-stone-50/70 px-6 py-4"><slot name="footer" /></footer>
  </dialog>
</template>

<style>
.admin-drawer[open] {
  animation: admin-drawer-in 0.35s var(--ease-calm);
}
@keyframes admin-drawer-in {
  from { opacity: 0; translate: 0 3rem; }
}
</style>
