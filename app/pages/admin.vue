<script setup>
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'لوحة الإدارة — سنـايا أكاديمي', robots: 'noindex' })

const route = useRoute()
const router = useRouter()
const { toasts, toast } = useToasts()

const TABS = [
  ['overview', 'الرئيسية', 'lucide:house'],
  ['calendar', 'التقويم', 'lucide:calendar-days'],
  ['teachers', 'المعلمون', 'lucide:graduation-cap'],
  ['students', 'الطلاب', 'lucide:users']
]

const state = ref('loading') // loading | login | ready
const loading = ref(false)
const failed = ref('')
const data = ref({ teachers: [], students: [], lessons: [] })
const thisMonthStart = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
const month = ref(thisMonthStart())
const tab = ref(TABS.some(([id]) => id === route.query.view) ? route.query.view : 'overview')
const teacherFilter = ref('')
const dialog = ref(null) // { session } | { defaults } | null
const now = ref(new Date())
const timeZone = ref('')

const api = async (url, options = {}) => {
  try {
    return await $fetch(url, options)
  } catch (e) {
    if (e.statusCode === 401) state.value = 'login'
    throw e
  }
}

let request = 0
async function load() {
  const current = ++request
  const days = monthDays(month.value)
  loading.value = true
  failed.value = ''
  try {
    const result = await api('/api/admin/data', {
      query: { from: days[0].toISOString(), to: addDays(days[41], 1).toISOString() }
    })
    if (current !== request) return // a newer month was asked for meanwhile
    data.value = result
    state.value = 'ready'
  } catch (e) {
    if (e.statusCode !== 401) failed.value = e.data?.message || 'تعذّر تحميل البيانات.'
  } finally {
    if (current === request) loading.value = false
  }
}

async function logout() {
  await $fetch('/api/admin/logout', { method: 'POST' })
  data.value = { teachers: [], students: [], lessons: [] }
  state.value = 'login'
}

// Every screen except the calendar is about the current month.
function go(next) {
  tab.value = next
  router.replace({ query: next === 'overview' ? {} : { view: next } })
  if (next !== 'calendar' && month.value.getTime() !== thisMonthStart().getTime()) month.value = thisMonthStart()
  window.scrollTo({ top: 0 })
}

function newSession({ date, userIds } = {}) {
  const start = date ? new Date(date) : null
  start?.setHours(17, 0)
  dialog.value = {
    defaults: { teacherId: teacherFilter.value, startsAt: start ? toLocalInput(start) : '', userIds }
  }
}

function closeDialog() {
  dialog.value = null
  load() // attendance is saved while the panel is open
}
function saved(text) {
  toast(text)
  closeDialog()
}

const shiftMonth = (by) => (month.value = new Date(month.value.getFullYear(), month.value.getMonth() + by, 1))
const monthTitle = computed(() => new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(month.value))

const allSessions = computed(() => toSessions(data.value.lessons))
const sessions = computed(() => allSessions.value.filter((s) => !teacherFilter.value || s.teacher_id === teacherFilter.value))
const monthSessions = computed(() =>
  allSessions.value.filter((s) => s.status !== 'cancelled' && new Date(s.starts_at).getMonth() === month.value.getMonth())
)
const teacherName = (id) => data.value.teachers.find((t) => t.id === id)?.name || 'بدون معلم'

const heading = computed(() => {
  if (tab.value !== 'overview') return { title: TABS.find(([id]) => id === tab.value)[1], sub: '' }
  return {
    title: now.value.getHours() < 12 ? 'صباح الخير' : 'مساء الخير',
    sub: new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now.value)
  }
})

const siteUrl = computed(() => {
  const url = useRequestURL()
  return `${url.protocol}//${url.host.replace(/^admin\./, '')}/`
})

// N: new session. T: current month.
function shortcut(event) {
  if (state.value !== 'ready' || dialog.value || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.target.closest('input, textarea, select, dialog')) return
  if (event.code === 'KeyN') {
    event.preventDefault()
    newSession()
  }
  if (event.code === 'KeyT' && tab.value === 'calendar') month.value = thisMonthStart()
}

let clock
onMounted(() => {
  timeZone.value = Intl.DateTimeFormat().resolvedOptions().timeZone
  clock = setInterval(() => (now.value = new Date()), 30_000)
  window.addEventListener('keydown', shortcut)
  load()
})
onBeforeUnmount(() => {
  clearInterval(clock)
  window.removeEventListener('keydown', shortcut)
})
watch(month, load)
</script>

<template>
  <div>
    <AdminLogin v-if="state === 'login'" @done="load" />

    <div v-else class="lg:flex">
      <!-- Sidebar (wide screens) -->
      <aside class="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-green-800 p-4 text-green-100 lg:flex">
        <div class="flex items-center gap-3 px-2 py-2">
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand-50">
            <img src="/images/emblem.webp" alt="" class="h-10 w-10 object-contain" />
          </span>
          <span>
            <span class="block font-bold text-white">سنـايا أكاديمي</span>
            <span class="block text-xs text-gold-200">لوحة الإدارة</span>
          </span>
        </div>

        <button type="button" class="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gold-300 font-bold text-green-800 transition hover:bg-gold-200 active:scale-[0.98]" @click="newSession()">
          <Icon name="lucide:plus" class="h-5 w-5" aria-hidden="true" /> حصة جديدة
          <kbd class="rounded-md bg-green-800/10 px-1.5 text-xs" aria-hidden="true">N</kbd>
        </button>

        <nav class="mt-6 space-y-1" aria-label="أقسام الإدارة">
          <button
            v-for="[id, label, icon] in TABS"
            :key="id"
            type="button"
            :aria-current="tab === id ? 'page' : undefined"
            class="relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition"
            :class="tab === id ? 'bg-white/10 text-white' : 'text-green-200 hover:bg-white/5 hover:text-white'"
            @click="go(id)">
            <span v-if="tab === id" class="absolute -start-4 h-6 w-1 rounded-e-full bg-gold-300" />
            <Icon :name="icon" class="h-5 w-5" :class="tab === id ? 'text-gold-300' : ''" aria-hidden="true" />
            {{ label }}
          </button>
        </nav>

        <div class="mt-auto space-y-1 border-t border-white/10 pt-3 text-sm">
          <a :href="siteUrl" class="flex min-h-10 items-center gap-3 rounded-xl px-3 hover:bg-white/5">
            <Icon name="lucide:external-link" class="h-4 w-4" aria-hidden="true" /> الموقع
          </a>
          <button type="button" class="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 hover:bg-white/5" @click="logout">
            <Icon name="lucide:log-out" class="h-4 w-4" aria-hidden="true" /> خروج
          </button>
        </div>
      </aside>

      <main class="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-7">
        <div class="mx-auto max-w-[96rem]">
          <header class="mb-6 flex items-center justify-between gap-3">
            <div>
              <h1 class="text-2xl font-bold text-stone-900 sm:text-3xl">{{ heading.title }}</h1>
              <p v-if="heading.sub" class="mt-1 text-sm text-stone-500">{{ heading.sub }}</p>
            </div>
            <div class="flex items-center gap-1">
              <Icon v-if="loading && state === 'ready'" name="lucide:loader-circle" class="h-5 w-5 animate-spin text-green-500" aria-label="جارٍ التحديث" />
              <a :href="siteUrl" :class="ui.icon" class="lg:!hidden" aria-label="الموقع"><Icon name="lucide:external-link" class="h-5 w-5" /></a>
              <button type="button" :class="ui.icon" class="lg:!hidden" aria-label="خروج" @click="logout"><Icon name="lucide:log-out" class="h-5 w-5" /></button>
            </div>
          </header>

          <div v-if="failed" role="alert" class="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-rose-100 px-5 py-4 text-sm text-rose-800">
            {{ failed }}
            <button type="button" :class="ui.secondary" @click="load">إعادة المحاولة</button>
          </div>

          <!-- Placeholder shapes while the first load runs -->
          <div v-if="state === 'loading'" v-show="!failed" class="animate-pulse space-y-5" aria-busy="true" aria-label="جارٍ التحميل">
            <div class="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
              <div class="h-64 rounded-3xl bg-stone-200" />
              <div class="grid grid-cols-2 gap-4"><div v-for="i in 4" :key="i" class="h-30 rounded-3xl bg-stone-200" /></div>
            </div>
            <div class="h-72 rounded-3xl bg-stone-200" />
          </div>

          <Transition v-else mode="out-in" enter-active-class="transition duration-200 ease-out" enter-from-class="translate-y-2 opacity-0" leave-active-class="transition duration-100" leave-to-class="opacity-0">
            <AdminOverview
              v-if="tab === 'overview'"
              :sessions="allSessions"
              :teachers="data.teachers"
              :students="data.students"
              :now="now"
              :teacher-name="teacherName"
              @open="dialog = { session: $event }"
              @add="newSession"
              @go="go" />

            <section v-else-if="tab === 'calendar'">
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-1 rounded-2xl border border-stone-200 bg-white p-1">
                  <button type="button" :class="ui.icon" aria-label="الشهر السابق" @click="shiftMonth(-1)"><Icon name="lucide:chevron-right" class="h-5 w-5" /></button>
                  <h2 class="min-w-36 text-center font-bold" aria-live="polite">{{ monthTitle }}</h2>
                  <button type="button" :class="ui.icon" aria-label="الشهر التالي" @click="shiftMonth(1)"><Icon name="lucide:chevron-left" class="h-5 w-5" /></button>
                </div>
                <button type="button" :class="ui.secondary" @click="month = thisMonthStart()">اليوم</button>
                <span class="ms-auto text-xs text-stone-400">بتوقيت {{ timeZone }}</span>
              </div>

              <div class="my-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="تصفية حسب المعلم">
                <button
                  v-for="t in [{ id: '', name: 'كل المعلمين' }, ...data.teachers.filter((x) => x.active)]"
                  :key="t.id"
                  type="button"
                  :aria-pressed="teacherFilter === t.id"
                  class="flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition"
                  :class="teacherFilter === t.id ? 'border-green-600 bg-green-600 text-white' : 'border-stone-200 bg-white text-stone-600 hover:border-green-300'"
                  @click="teacherFilter = t.id">
                  <span v-if="t.id" class="h-2.5 w-2.5 rounded-full ring-2 ring-white" :class="teacherColor(t.id).dot" />
                  {{ t.name }}
                </button>
              </div>

              <MonthCalendar :month="month" :sessions="sessions" :now="now" :teacher-name="teacherName" @open="dialog = { session: $event }" @add="newSession" />
            </section>

            <AdminTeachers
              v-else-if="tab === 'teachers'"
              :teachers="data.teachers"
              :sessions="monthSessions"
              :api="api"
              @schedule="teacherFilter = $event; go('calendar')"
              @saved="load" />

            <AdminStudents v-else :students="data.students" @add="newSession" />
          </Transition>
        </div>
      </main>

      <!-- Tab bar (phones and tablets) -->
      <nav class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t border-stone-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="أقسام الإدارة">
        <template v-for="([id, label, icon], i) in TABS" :key="id">
          <span v-if="i === 2" class="flex justify-center">
            <button type="button" class="-mt-6 mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white shadow-lg ring-4 ring-white transition active:scale-95" aria-label="حصة جديدة" @click="newSession()">
              <Icon name="lucide:plus" class="h-6 w-6" />
            </button>
          </span>
          <button type="button" :aria-current="tab === id ? 'page' : undefined" class="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold" :class="tab === id ? 'text-green-600' : 'text-stone-400'" @click="go(id)">
            <Icon :name="icon" class="h-5 w-5" aria-hidden="true" />
            {{ label }}
          </button>
        </template>
      </nav>

      <SessionDialog
        v-if="dialog"
        :session="dialog.session"
        :defaults="dialog.defaults"
        :teachers="data.teachers"
        :students="data.students"
        :api="api"
        @close="closeDialog"
        @saved="saved" />
    </div>

    <div class="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
      <TransitionGroup enter-active-class="transition duration-300" enter-from-class="translate-y-3 opacity-0" leave-active-class="transition duration-200" leave-to-class="opacity-0">
        <p v-for="t in toasts" :key="t.id" class="flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-2xl" :class="t.tone === 'error' ? 'bg-rose-700' : 'bg-green-800'">
          <Icon :name="t.tone === 'error' ? 'lucide:alert-triangle' : 'lucide:circle-check'" class="h-4 w-4 text-gold-300" aria-hidden="true" />
          {{ t.text }}
        </p>
      </TransitionGroup>
    </div>
  </div>
</template>
