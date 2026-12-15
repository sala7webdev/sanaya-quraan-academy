<script setup>
// Teachers sign in here and add the meeting link of each upcoming session.
useSeoMeta({ title: 'دخول المعلمين — سنـايا أكاديمي', robots: 'noindex' })

const { session, fetch: refreshSession, clear } = useUserSession()
const signedIn = computed(() => !!session.value?.teacher)

const form = reactive({ phone: '', password: '' })
const error = ref('')
const busy = ref(false)
const data = ref(null) // { name, sessions }
const drafts = reactive({})
const notes = reactive({}) // per session: { text, failed }

// Forms stay disabled until scripts have loaded.
const ready = ref(false)
onMounted(() => {
  ready.value = true
  if (signedIn.value) load()
})

async function load() {
  error.value = ''
  try {
    data.value = await $fetch('/api/teacher/sessions')
    for (const s of data.value.sessions) drafts[s.session_id] = s.link
  } catch (e) {
    if (e.statusCode === 401) await refreshSession()
    else error.value = e.data?.message || 'تعذّر تحميل الحصص.'
  }
}

async function login() {
  error.value = ''
  busy.value = true
  try {
    await $fetch('/api/teacher/login', { method: 'POST', body: form })
    form.password = ''
    await refreshSession()
    await load()
  } catch (e) {
    error.value = e.data?.message || 'تعذّر الاتصال، حاول مرة أخرى.'
  } finally {
    busy.value = false
  }
}

async function save(s) {
  const id = s.session_id
  notes[id] = null
  busy.value = true
  try {
    const { link } = await $fetch(`/api/teacher/sessions/${id}`, { method: 'PATCH', body: { link: drafts[id] } })
    s.link = drafts[id] = link
    notes[id] = { text: 'تم الحفظ، وسيظهر الرابط للطلاب.' }
  } catch (e) {
    if (e.statusCode === 401) await refreshSession()
    else notes[id] = { text: e.data?.message || 'تعذّر الحفظ.', failed: true }
  } finally {
    busy.value = false
  }
}

async function logout() {
  await clear()
  data.value = null
}

const field = 'sanaya-focus mt-1.5 w-full rounded-2xl border border-sage-300 bg-white px-4 py-3 text-base'
const button = 'sanaya-focus rounded-full bg-green-600 px-6 py-3 font-semibold text-sand-50 hover:bg-green-700 disabled:opacity-50'
</script>

<template>
  <section class="min-h-dvh bg-sand-50 px-5 pb-20 pt-32">
    <div v-if="!signedIn" class="sanaya-frame mx-auto max-w-md rounded-[2rem] border-2 border-gold-200 bg-white p-8 shadow-soft">
      <h1 class="text-center text-2xl font-bold text-green-700">دخول المعلمين</h1>
      <form method="post" class="relative mt-6 space-y-4" @submit.prevent="login">
        <label class="block text-sm font-semibold text-green-700">
          رقم الهاتف
          <input v-model="form.phone" name="phone" type="tel" autocomplete="tel" dir="ltr" required placeholder="01XXXXXXXXX" :class="field" />
        </label>
        <label class="block text-sm font-semibold text-green-700">
          كلمة المرور
          <input v-model="form.password" name="password" type="password" autocomplete="current-password" required :class="field" />
        </label>
        <p v-if="error" role="alert" class="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
        <button type="submit" :disabled="!ready || busy" :class="button" class="w-full">{{ busy ? 'لحظة…' : 'دخول' }}</button>
      </form>
      <p class="mt-4 text-center text-xs leading-6 text-ink-muted">تحصل على كلمة المرور من إدارة الأكاديمية.</p>
    </div>

    <div v-else class="mx-auto max-w-2xl">
      <h1 class="text-2xl font-bold text-green-700">أهلًا {{ data?.name }}</h1>
      <p class="mt-1 text-sm text-ink-muted">أضف رابط كل حصة قادمة، وسيظهر لطلابها في حساباتهم.</p>

      <p v-if="error" role="alert" class="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ error }} <button type="button" class="underline" @click="load">إعادة المحاولة</button>
      </p>
      <p v-else-if="!data" class="mt-6 text-ink-muted">جارٍ التحميل…</p>
      <p v-else-if="!data.sessions.length" class="mt-6 rounded-[2rem] border border-sage-200 bg-white p-7 text-ink-muted">
        لا توجد حصص قادمة.
      </p>

      <ul v-else class="mt-6 space-y-4">
        <li
          v-for="(s, i) in data.sessions"
          :key="s.session_id"
          class="rounded-[2rem] bg-white p-6"
          :class="i === 0 ? 'border-2 border-gold-300 shadow-soft' : 'border border-sage-200'">
          <p v-if="i === 0" class="mb-2 inline-block rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-500">الحصة القادمة</p>
          <p class="font-bold text-green-700">{{ formatDay(new Date(s.starts_at)) }} · {{ formatTime(s.starts_at) }}</p>
          <p class="mt-1 text-sm text-ink-muted">{{ s.students.join('، ') }} · {{ s.duration_minutes.toLocaleString('ar-EG') }} دقيقة</p>
          <form class="mt-3 flex flex-wrap items-end gap-3" @submit.prevent="save(s)">
            <label class="min-w-0 flex-1 basis-64 text-sm font-semibold text-green-700">
              رابط الحصة
              <input v-model.trim="drafts[s.session_id]" type="url" dir="ltr" placeholder="https://zoom.us/…" :class="field" />
            </label>
            <button type="submit" :disabled="busy || drafts[s.session_id] === s.link" :class="button">حفظ</button>
          </form>
          <p v-if="notes[s.session_id]" role="status" class="mt-2 text-sm" :class="notes[s.session_id].failed ? 'text-red-700' : 'text-green-600'">
            {{ notes[s.session_id].text }}
          </p>
        </li>
      </ul>

      <button type="button" class="sanaya-focus mt-8 text-sm font-semibold text-ink-muted underline" @click="logout">
        تسجيل الخروج
      </button>
    </div>
  </section>
</template>
