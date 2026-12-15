<script setup>
const props = defineProps({ mode: { type: String, required: true } })
const isRegister = computed(() => props.mode === 'register')

const form = reactive({ name: '', age: '', phone: '', city: '', password: '' })
const error = ref('')
const busy = ref(false)
const ready = ref(false)
onMounted(() => (ready.value = true))

const { fetch: refreshSession } = useUserSession()

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await $fetch(`/api/auth/${props.mode}`, { method: 'POST', body: form })
    await refreshSession()
    await navigateTo('/account')
  } catch (e) {
    error.value = e.data?.message || 'تعذّر الاتصال، حاول مرة أخرى.'
  } finally {
    busy.value = false
  }
}

const field = 'sanaya-focus mt-1.5 w-full rounded-2xl border border-sage-300 bg-white px-4 py-3 text-base'
</script>

<template>
  <section class="min-h-dvh bg-sand-50 px-5 pb-20 pt-32">
    <div class="sanaya-frame mx-auto max-w-md rounded-[2rem] border-2 border-gold-200 bg-white p-8 shadow-soft">
      <h1 class="text-center text-2xl font-bold text-green-700">
        {{ isRegister ? 'إنشاء حساب' : 'تسجيل الدخول' }}
      </h1>

      <!-- method=post keeps the password out of the address bar if scripts have not loaded -->
      <form method="post" class="relative mt-6 space-y-4" @submit.prevent="submit">
        <template v-if="isRegister">
          <label class="block text-sm font-semibold text-green-700">
            الاسم
            <input v-model="form.name" name="name" autocomplete="name" required maxlength="80" :class="field" />
          </label>
          <label class="block text-sm font-semibold text-green-700">
            العمر
            <input v-model="form.age" name="age" type="number" inputmode="numeric" min="4" max="100" required :class="field" />
          </label>
        </template>
        <label class="block text-sm font-semibold text-green-700">
          رقم الهاتف
          <input v-model="form.phone" name="phone" type="tel" autocomplete="tel" dir="ltr" required placeholder="01XXXXXXXXX" :class="field" />
        </label>
        <label v-if="isRegister" class="block text-sm font-semibold text-green-700">
          المدينة
          <select v-model="form.city" name="city" required :class="field">
            <option value="" disabled>اختر المدينة</option>
            <optgroup v-for="(cities, governorate) in EGYPT_CITIES" :key="governorate" :label="governorate">
              <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
            </optgroup>
          </select>
        </label>
        <label class="block text-sm font-semibold text-green-700">
          كلمة المرور
          <input
            v-model="form.password"
            name="password"
            type="password"
            :autocomplete="isRegister ? 'new-password' : 'current-password'"
            minlength="8"
            required
            :class="field" />
        </label>

        <p v-if="error" role="alert" class="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

        <button
          type="submit"
          :disabled="!ready || busy"
          class="sanaya-focus w-full rounded-full bg-green-600 py-3.5 font-semibold text-sand-50 hover:bg-green-700 disabled:opacity-60">
          {{ busy ? 'لحظة…' : isRegister ? 'إنشاء الحساب' : 'دخول' }}
        </button>
      </form>

      <p v-if="isRegister" class="mt-4 text-center text-xs leading-6 text-ink-muted">
        نستخدم بياناتك لتنظيم الحصص والتواصل معك فقط. للأطفال، يسجّل ولي الأمر.
      </p>
      <p class="mt-4 text-center text-sm">
        <NuxtLink :to="isRegister ? '/login' : '/register'" class="font-semibold text-green-700 underline">
          {{ isRegister ? 'لديك حساب؟ سجّل الدخول' : 'ليس لديك حساب؟ أنشئ حسابًا' }}
        </NuxtLink>
      </p>
      <p v-if="!isRegister" class="mt-3 text-center text-sm">
        <NuxtLink to="/teacher" class="text-ink-muted underline">أنت معلم؟ ادخل من هنا</NuxtLink>
      </p>
    </div>
  </section>
</template>
