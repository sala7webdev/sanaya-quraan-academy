<script setup>
definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'حسابي — سنـايا أكاديمي', robots: 'noindex' })

const { user, clear } = useUserSession()
const { data: lessons, error } = await useFetch('/api/me/lessons', { default: () => [] })
const push = usePush()
const state = ref('loading') // loading | unsupported | off | on
const message = ref('')

watch(
  lessons,
  (list) => {
    if (import.meta.client && !error.value) localStorage.setItem(LESSONS_KEY, JSON.stringify(list))
  },
  { immediate: true }
)

// Dates are shown in the visitor's own time zone, so only after mounting.
const mounted = ref(false)
onMounted(async () => {
  mounted.value = true
  if (!push.supported()) return (state.value = 'unsupported')
  state.value = (await push.current()) && Notification.permission === 'granted' ? 'on' : 'off'
})

async function enable() {
  message.value = ''
  try {
    await push.enable()
    state.value = 'on'
  } catch (e) {
    message.value = e.data?.message || e.message
  }
}

async function test() {
  const { sent } = await $fetch('/api/push/test', { method: 'POST' })
  message.value = sent ? 'أرسلنا إشعارًا تجريبيًا.' : 'تعذّر الإرسال، فعّل الإشعارات من جديد.'
}

async function logout() {
  await push.disable().catch(() => {})
  localStorage.removeItem(LESSONS_KEY)
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <section class="min-h-dvh bg-sand-50 px-5 pb-20 pt-32">
    <div class="mx-auto max-w-2xl">
      <h1 class="text-2xl font-bold text-green-700">أهلًا {{ user?.name }}</h1>

      <div class="sanaya-frame mt-6 rounded-[2rem] border-2 border-gold-200 bg-white p-7">
        <h2 class="font-bold text-green-700">حصصك القادمة</h2>
        <p v-if="error" class="mt-3 text-sm text-red-700">تعذّر تحميل الحصص.</p>
        <p v-else-if="!lessons.length" class="mt-3 text-sm text-ink-muted">
          لم يتم تحديد مواعيد بعد. سنتواصل معك لتحديدها.
        </p>
        <ul v-else class="relative mt-3 divide-y divide-sand-200">
          <li v-for="lesson in lessons" :key="lesson.id" class="flex flex-wrap items-center justify-between gap-3 py-4">
            <span>
              <span class="block font-semibold">{{ mounted ? formatLesson(lesson.starts_at) : '…' }}</span>
              <span class="text-sm text-ink-muted">{{ lesson.teacher }}</span>
            </span>
            <a
              v-if="lesson.link"
              :href="lesson.link"
              target="_blank"
              rel="noopener noreferrer"
              class="sanaya-focus rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-sand-50">
              دخول الحصة
            </a>
          </li>
        </ul>
      </div>

      <div class="mt-6 rounded-[2rem] border border-sage-200 bg-sage-100 p-7">
        <h2 class="font-bold text-green-700">تذكير بالحصص</h2>
        <p class="mt-2 text-sm text-ink-soft">إشعار قبل الحصة بيوم، وآخر قبلها بساعة.</p>
        <p v-if="state === 'unsupported'" class="mt-3 text-sm text-ink-muted">
          هذا المتصفح لا يدعم الإشعارات. على آيفون: أضف الموقع إلى الشاشة الرئيسية ثم افتحه من هناك.
        </p>
        <button v-else-if="state === 'off'" type="button" class="sanaya-focus mt-4 rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-sand-50" @click="enable">
          تفعيل الإشعارات
        </button>
        <button v-else-if="state === 'on'" type="button" class="sanaya-focus mt-4 rounded-full border border-green-600 px-6 py-2.5 text-sm font-semibold text-green-700" @click="test">
          إرسال إشعار تجريبي
        </button>
        <p v-if="message" role="status" class="mt-3 text-sm text-green-700">{{ message }}</p>
      </div>

      <button type="button" class="sanaya-focus mt-8 text-sm font-semibold text-ink-muted underline" @click="logout">
        تسجيل الخروج
      </button>
    </div>
  </section>
</template>
