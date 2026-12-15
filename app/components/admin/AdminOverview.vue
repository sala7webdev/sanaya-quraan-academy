<script setup>
const props = defineProps({
  sessions: { type: Array, required: true }, // all sessions of the current month grid
  teachers: { type: Array, required: true },
  students: { type: Array, required: true },
  now: { type: Date, required: true },
  teacherName: { type: Function, required: true }
})
const emit = defineEmits(['open', 'add', 'go'])

const live = computed(() => props.sessions.filter((s) => s.status !== 'cancelled'))
const next = computed(() => live.value.find((s) => endOf(s) > props.now))
const today = computed(() => live.value.filter((s) => sameDay(s.starts_at, props.now)))
const month = computed(() => live.value.filter((s) => new Date(s.starts_at).getMonth() === props.now.getMonth()))

const attendance = computed(() => {
  const rows = month.value.flatMap((s) => s.students)
  const done = rows.filter((l) => l.status === 'done').length
  const absent = rows.filter((l) => l.status === 'absent').length
  return { done, absent, rate: done + absent ? Math.round((done / (done + absent)) * 100) : null }
})

const week = computed(() => {
  const start = weekStart(props.now)
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i)
    return {
      date,
      name: new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date),
      count: live.value.filter((s) => sameDay(s.starts_at, date)).length,
      today: sameDay(date, props.now)
    }
  })
  const max = Math.max(1, ...days.map((d) => d.count))
  return { days: days.map((d) => ({ ...d, height: (d.count / max) * 100 })), total: days.reduce((n, d) => n + d.count, 0) }
})

const unmarked = computed(() =>
  month.value.filter((s) => endOf(s) < props.now && s.students.some((l) => l.status === 'scheduled'))
)
const idle = computed(() => props.students.filter((u) => !u.upcoming))

const load = computed(() => {
  const rows = props.teachers
    .filter((t) => t.active)
    .map((t) => ({
      ...t,
      hours: month.value.filter((s) => s.teacher_id === t.id).reduce((n, s) => n + s.duration_minutes, 0) / 60
    }))
    .sort((a, b) => b.hours - a.hours)
  const max = Math.max(1, ...rows.map((r) => r.hours))
  return rows.map((r) => ({ ...r, width: (r.hours / max) * 100 }))
})

const tiles = computed(() => [
  { label: 'حصص اليوم', value: num(today.value.length), note: `${num(today.value.filter((s) => endOf(s) < props.now).length)} انتهت`, icon: 'lucide:sun', go: 'calendar' },
  { label: 'حصص الشهر', value: num(month.value.length), note: `${num(month.value.filter((s) => endOf(s) > props.now).length)} متبقية`, icon: 'lucide:calendar-check', go: 'calendar' },
  { label: 'الطلاب', value: num(props.students.length), note: idle.value.length ? `${num(idle.value.length)} بلا حصص قادمة` : 'الكل لديه حصص', icon: 'lucide:users', go: 'students' },
  { label: 'نسبة الحضور', value: attendance.value.rate === null ? '—' : `${num(attendance.value.rate)}٪`, note: attendance.value.rate === null ? 'لم يُسجل حضور بعد' : `${num(attendance.value.done)} حضر · ${num(attendance.value.absent)} غاب`, icon: 'lucide:circle-check', meter: attendance.value.rate }
])

const state = (s) => (endOf(s) < props.now ? 'past' : new Date(s.starts_at) <= props.now ? 'now' : 'soon')
</script>

<template>
  <div class="space-y-5">
    <div class="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
      <!-- Next session -->
      <section class="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-green-600 to-green-800 p-6 text-white sm:p-8">
        <div class="sanaya-texture pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div v-if="next" class="relative flex h-full flex-col">
          <p class="flex items-center gap-2 text-sm font-semibold text-gold-200">
            <span class="h-2 w-2 rounded-full bg-gold-300" :class="state(next) === 'now' ? 'animate-pulse' : ''" />
            {{ state(next) === 'now' ? 'جارية الآن' : `الحصة القادمة ${relativeTime(next.starts_at, now)}` }}
          </p>
          <p class="mt-3 text-4xl font-bold sm:text-5xl">{{ formatTime(next.starts_at) }}</p>
          <p class="mt-1 text-green-100">{{ formatDay(new Date(next.starts_at)) }} · {{ num(next.duration_minutes) }} دقيقة · {{ teacherName(next.teacher_id) }}</p>
          <div class="mt-5 flex items-center gap-3">
            <span class="flex -space-x-2 space-x-reverse">
              <AdminAvatar v-for="l in next.students" :key="l.id" :name="l.student" size="h-9 w-9 text-xs" />
            </span>
            <span class="text-sm text-green-100">{{ next.students.map((l) => l.student).join('، ') }}</span>
          </div>
          <div class="mt-auto flex flex-wrap gap-3 pt-6">
            <a v-if="next.link" :href="next.link" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-300 px-5 text-sm font-bold text-green-800 transition hover:bg-gold-200">
              <Icon name="lucide:video" class="h-4 w-4" aria-hidden="true" /> دخول الحصة
            </a>
            <button type="button" class="min-h-11 rounded-xl border border-white/25 px-5 text-sm font-semibold transition hover:bg-white/10" @click="emit('open', next)">
              التفاصيل
            </button>
          </div>
        </div>
        <div v-else class="relative">
          <p class="text-2xl font-bold">لا توجد حصص قادمة</p>
          <p class="mt-1 text-green-100">أضف حصة لتظهر هنا مع رابط الدخول.</p>
          <button type="button" class="mt-5 min-h-11 rounded-xl bg-gold-300 px-5 text-sm font-bold text-green-800" @click="emit('add')">+ حصة جديدة</button>
        </div>
      </section>

      <!-- Key numbers -->
      <div class="grid grid-cols-2 gap-3 sm:gap-4">
        <component
          :is="tile.go ? 'button' : 'div'"
          v-for="tile in tiles"
          :key="tile.label"
          :type="tile.go ? 'button' : undefined"
          :class="[ui.card, tile.go ? 'transition hover:-translate-y-0.5 hover:border-green-300' : '']"
          class="p-4 text-start sm:p-5"
          @click="tile.go && emit('go', tile.go)">
          <span class="flex items-center justify-between text-sm text-stone-500">
            {{ tile.label }}
            <Icon :name="tile.icon" class="h-4 w-4 text-gold-400" aria-hidden="true" />
          </span>
          <span class="mt-2 block text-3xl font-bold text-stone-900">{{ tile.value }}</span>
          <span v-if="tile.meter != null" class="mt-2 block h-1.5 overflow-hidden rounded-full bg-green-100">
            <span class="block h-full rounded-full bg-green-500" :style="{ width: `${tile.meter}%` }" />
          </span>
          <span class="mt-1 block text-xs text-stone-500">{{ tile.note }}</span>
        </component>
      </div>
    </div>

    <div class="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
      <!-- This week -->
      <section :class="ui.card" class="p-5 sm:p-6">
        <div class="flex items-baseline justify-between">
          <h2 class="font-bold">حصص هذا الأسبوع</h2>
          <p class="text-sm text-stone-500">{{ num(week.total) }} حصة</p>
        </div>
        <ul class="mt-5 grid h-44 grid-cols-7 items-end gap-2 border-b border-stone-200">
          <li v-for="d in week.days" :key="d.name" class="group flex h-full flex-col items-center justify-end" :title="`${d.name}: ${num(d.count)} حصة`">
            <span class="mb-1 text-xs font-bold text-stone-700">{{ d.count ? num(d.count) : '' }}</span>
            <span class="w-full max-w-6 rounded-t-[4px] transition-all duration-500 group-hover:brightness-110" :class="d.today ? 'bg-green-600' : 'bg-green-300'" :style="{ height: `${d.height * 0.82}%` }" />
          </li>
        </ul>
        <ul class="mt-2 grid grid-cols-7 gap-2 text-center text-xs" aria-hidden="true">
          <li v-for="d in week.days" :key="d.name" class="truncate" :class="d.today ? 'font-bold text-green-700' : 'text-stone-500'">{{ d.name }}</li>
        </ul>
        <table class="sr-only">
          <caption>عدد الحصص في كل يوم من هذا الأسبوع</caption>
          <tr v-for="d in week.days" :key="d.name"><th scope="row">{{ d.name }}</th><td>{{ d.count }}</td></tr>
        </table>
      </section>

      <!-- Today -->
      <section :class="ui.card" class="p-5 sm:p-6">
        <h2 class="font-bold">جدول اليوم</h2>
        <AdminEmpty v-if="!today.length" icon="lucide:coffee" title="يوم هادئ" text="لا توجد حصص اليوم." />
        <ol v-else class="mt-4 max-h-56 space-y-1 overflow-y-auto">
          <li v-for="s in today" :key="s.session_id">
            <button type="button" class="flex w-full items-center gap-3 rounded-2xl p-2.5 text-start transition hover:bg-stone-50" :class="state(s) === 'past' ? 'opacity-55' : ''" @click="emit('open', s)">
              <span class="w-16 shrink-0 text-sm font-bold">{{ formatTime(s.starts_at) }}</span>
              <span class="h-9 w-1 shrink-0 rounded-full" :class="teacherColor(s.teacher_id).dot" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ s.students.map((l) => l.student).join('، ') }}</span>
                <span class="block text-xs text-stone-500">{{ teacherName(s.teacher_id) }}</span>
              </span>
              <span v-if="state(s) === 'now'" class="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-bold text-gold-500">الآن</span>
            </button>
          </li>
        </ol>
      </section>
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <section :class="ui.card" class="p-5">
        <h2 class="flex items-center justify-between font-bold">
          حضور لم يُسجل
          <span v-if="unmarked.length" class="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs text-gold-500">{{ num(unmarked.length) }}</span>
        </h2>
        <AdminEmpty v-if="!unmarked.length" icon="lucide:check-check" title="كل شيء مسجل" />
        <ul v-else class="mt-3 max-h-64 space-y-2 overflow-y-auto">
          <li v-for="s in unmarked" :key="s.session_id" class="flex items-center gap-3">
            <span class="min-w-0 flex-1 text-sm">
              <span class="block truncate font-semibold">{{ s.students.map((l) => l.student).join('، ') }}</span>
              <span class="block text-xs text-stone-500">{{ formatDay(new Date(s.starts_at)) }} · {{ formatTime(s.starts_at) }}</span>
            </span>
            <button type="button" :class="ui.secondary" @click="emit('open', s)">سجّل</button>
          </li>
        </ul>
      </section>

      <section :class="ui.card" class="p-5">
        <h2 class="flex items-center justify-between font-bold">
          طلاب بلا حصص قادمة
          <span v-if="idle.length" class="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs text-gold-500">{{ num(idle.length) }}</span>
        </h2>
        <AdminEmpty v-if="!idle.length" icon="lucide:party-popper" title="الجميع مجدول" />
        <ul v-else class="mt-3 max-h-64 space-y-2 overflow-y-auto">
          <li v-for="u in idle" :key="u.id" class="flex items-center gap-3">
            <AdminAvatar :name="u.name" size="h-9 w-9 text-xs" />
            <span class="min-w-0 flex-1 text-sm">
              <span class="block truncate font-semibold">{{ u.name }}</span>
              <span class="block text-xs text-stone-500">{{ u.city }}</span>
            </span>
            <button type="button" :class="ui.secondary" @click="emit('add', { userIds: [u.id] })">جدولة</button>
          </li>
        </ul>
      </section>

      <section :class="ui.card" class="p-5">
        <h2 class="font-bold">ساعات المعلمين <span class="text-xs font-normal text-stone-400">هذا الشهر</span></h2>
        <AdminEmpty v-if="!load.length" icon="lucide:graduation-cap" title="لا يوجد معلمون">
          <button type="button" :class="ui.secondary" @click="emit('go', 'teachers')">أضف معلمًا</button>
        </AdminEmpty>
        <ul v-else class="mt-4 space-y-3">
          <li v-for="t in load" :key="t.id">
            <p class="flex justify-between text-sm">
              <span class="font-semibold">{{ t.name }}</span>
              <span class="text-stone-500">{{ num(t.hours) }} ساعة</span>
            </p>
            <span class="mt-1.5 block h-2 rounded-full bg-stone-100">
              <span class="block h-full rounded-full transition-all duration-500" :class="teacherColor(t.id).dot" :style="{ width: `${t.width}%` }" />
            </span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
