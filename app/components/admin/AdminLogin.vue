<script setup>
const emit = defineEmits(['done'])
const key = ref('')
const shown = ref(false)
const error = ref('')
const busy = ref(false)

async function login() {
  error.value = ''
  busy.value = true
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { key: key.value } })
    emit('done')
  } catch (e) {
    error.value = e.data?.message || 'حدث خطأ.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-dvh items-center justify-center bg-gradient-to-bl from-green-600 to-green-800 px-4">
    <div class="sanaya-texture pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
    <form method="post" class="relative w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl" @submit.prevent="login">
      <img src="/images/emblem.webp" alt="" class="mx-auto h-20 w-20 object-contain" />
      <h1 class="mt-3 text-2xl font-bold">إدارة سنـايا</h1>
      <p class="mt-1 text-sm text-stone-500">أدخل مفتاح الإدارة للمتابعة</p>
      <div class="relative mt-6">
        <input v-model="key" :type="shown ? 'text' : 'password'" autocomplete="current-password" aria-label="مفتاح الإدارة" placeholder="مفتاح الإدارة" required :class="ui.field" class="pe-12" />
        <button type="button" :class="ui.icon" class="absolute end-0.5 top-0.5" :aria-label="shown ? 'إخفاء المفتاح' : 'إظهار المفتاح'" :aria-pressed="shown" @click="shown = !shown">
          <Icon :name="shown ? 'lucide:eye-off' : 'lucide:eye'" class="h-4 w-4" />
        </button>
      </div>
      <p v-if="error" role="alert" class="mt-3 text-sm text-rose-600">{{ error }}</p>
      <button :disabled="busy" :class="ui.primary" class="mt-4 w-full">
        <Icon v-if="busy" name="lucide:loader-circle" class="h-4 w-4 animate-spin" aria-hidden="true" />
        دخول
      </button>
    </form>
  </div>
</template>
