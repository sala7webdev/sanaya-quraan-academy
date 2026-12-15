<script setup>
const props = defineProps({
  month: { type: Date, required: true },
  sessions: { type: Array, required: true },
  now: { type: Date, required: true },
  teacherName: { type: Function, required: true }
})
const emit = defineEmits(['open', 'add'])

const WEEKDAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
const selected = ref(new Date().toDateString())

// Keep the day panel inside the month on screen.
watch(
  () => props.month,
  (month) => {
    const today = new Date()
    selected.value = (today.getMonth() === month.getMonth() && today.getFullYear() === month.getFullYear() ? today : month).toDateString()
  }
)

const days = computed(() =>
  monthDays(props.month).map((date) => ({
    date,
    key: date.toDateString(),
    inMonth: date.getMonth() === props.month.getMonth(),
    today: sameDay(date, props.now),
    sessions: props.sessions.filter((s) => sameDay(s.starts_at, date))
  }))
)
const selectedDay = computed(() => days.value.find((d) => d.key === selected.value) || days.value.find((d) => d.inMonth))

// Hover card, fixed to the screen so no calendar cell can cut it off.
const tip = ref(null)
function show(event, session) {
  const box = event.currentTarget.getBoundingClientRect()
  const width = 272
  const below = box.bottom + 260 < window.innerHeight
  tip.value = {
    session,
    style: {
      width: `${width}px`,
      left: `${Math.min(Math.max(box.left + box.width / 2 - width / 2, 8), window.innerWidth - width - 8)}px`,
      ...(below ? { top: `${box.bottom + 8}px` } : { bottom: `${window.innerHeight - box.top + 8}px` })
    }
  }
}
const hide = () => (tip.value = null)
function open(session) {
  hide()
  emit('open', session)
}
onMounted(() => window.addEventListener('scroll', hide, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', hide))

const mark = (status) => (status === 'done' ? '✓' : status === 'absent' ? '✗' : '')
</script>

<template>
  <div class="grid items-start gap-5 2xl:grid-cols-[1fr_22rem]">
    <div :class="ui.card" class="overflow-hidden">
      <div class="grid grid-cols-7 text-center text-xs font-bold text-stone-400">
        <span v-for="name in WEEKDAYS" :key="name" class="truncate py-3">{{ name }}</span>
      </div>
      <div class="grid grid-cols-7 gap-px border-t border-stone-100 bg-stone-100">
        <div
          v-for="day in days"
          :key="day.key"
          class="group relative min-h-16 p-1.5 transition-colors md:min-h-32"
          :class="[day.inMonth ? 'bg-white' : 'bg-stone-50/80', selectedDay?.key === day.key ? '!bg-green-50' : 'hover:bg-stone-50']"
          @click="selected = day.key">
          <div class="flex items-center justify-between">
            <button
              type="button"
              class="h-8 w-8 rounded-full text-sm font-bold focus-visible:outline-2 focus-visible:outline-green-600"
              :class="day.today ? 'bg-green-600 text-white shadow-md' : day.inMonth ? 'text-stone-700' : 'text-stone-300'"
              :aria-label="`${formatDay(day.date)}، ${day.sessions.length} حصص`"
              :aria-pressed="selectedDay?.key === day.key">
              {{ num(day.date.getDate()) }}
            </button>
            <button
              type="button"
              class="hidden h-7 w-7 items-center justify-center rounded-lg text-green-600 opacity-0 transition hover:bg-green-100 focus:opacity-100 group-hover:opacity-100 md:flex"
              :aria-label="`حصة جديدة ${formatDay(day.date)}`"
              @click.stop="emit('add', { date: day.date })">
              <Icon name="lucide:plus" class="h-4 w-4" />
            </button>
          </div>

          <!-- Phones: dots only, the list is under the calendar -->
          <div class="mt-1 flex flex-wrap justify-center gap-0.5 md:hidden" aria-hidden="true">
            <span v-for="s in day.sessions" :key="s.session_id" class="h-1.5 w-1.5 rounded-full" :class="teacherColor(s.teacher_id).dot" />
          </div>

          <ul class="mt-1 hidden space-y-1 md:block">
            <li v-for="s in day.sessions.slice(0, 3)" :key="s.session_id">
              <button
                type="button"
                class="block w-full truncate rounded-lg border-s-[3px] px-1.5 py-1 text-start text-xs text-stone-800 transition hover:brightness-95"
                :class="[teacherColor(s.teacher_id).chip, s.status === 'cancelled' ? 'line-through opacity-40' : endOf(s) < now ? 'opacity-60' : '']"
                @mouseenter="show($event, s)"
                @mouseleave="hide"
                @focus="show($event, s)"
                @blur="hide"
                @click.stop="open(s)">
                <b>{{ formatTime(s.starts_at) }}</b> {{ s.students[0].student }}
                <span v-if="s.students.length > 1">+{{ num(s.students.length - 1) }}</span>
              </button>
            </li>
            <li v-if="day.sessions.length > 3" class="px-1.5 text-xs font-bold text-green-600">+{{ num(day.sessions.length - 3) }} أخرى</li>
          </ul>
        </div>
      </div>
    </div>

    <aside v-if="selectedDay" :class="ui.card" class="p-5 2xl:sticky 2xl:top-5">
      <h2 class="font-bold">{{ formatDay(selectedDay.date) }}</h2>
      <p class="text-sm text-stone-500">{{ selectedDay.sessions.length ? `${num(selectedDay.sessions.length)} حصة` : 'يوم فارغ' }}</p>
      <AdminEmpty v-if="!selectedDay.sessions.length" icon="lucide:calendar-plus" title="لا توجد حصص" />
      <ul v-else class="mt-4 grid gap-2 md:grid-cols-2 2xl:grid-cols-1">
        <li v-for="s in selectedDay.sessions" :key="s.session_id">
          <button
            type="button"
            class="block w-full rounded-2xl border-s-4 p-3.5 text-start text-sm transition hover:-translate-y-0.5 hover:shadow-md"
            :class="[teacherColor(s.teacher_id).chip, s.status === 'cancelled' ? 'line-through opacity-50' : '']"
            @click="open(s)">
            <span class="flex justify-between"><b>{{ formatTime(s.starts_at) }}</b><span class="text-xs text-stone-500">{{ num(s.duration_minutes) }} د</span></span>
            <span class="mt-1 block font-semibold">{{ s.students.map((l) => `${l.student} ${mark(l.status)}`).join('، ') }}</span>
            <span class="block text-xs text-stone-500">{{ teacherName(s.teacher_id) }}</span>
          </button>
        </li>
      </ul>
      <button type="button" :class="ui.secondary" class="mt-4 w-full" @click="emit('add', { date: selectedDay.date })">
        <Icon name="lucide:plus" class="h-4 w-4" aria-hidden="true" /> حصة في هذا اليوم
      </button>
    </aside>

    <div v-if="tip" role="tooltip" class="pointer-events-none fixed z-50 rounded-2xl bg-green-800 p-4 text-sm text-white shadow-2xl" :style="tip.style">
      <p class="flex items-baseline justify-between">
        <b class="text-lg">{{ formatTime(tip.session.starts_at) }}</b>
        <span class="text-xs text-green-200">{{ num(tip.session.duration_minutes) }} دقيقة</span>
      </p>
      <p class="mt-2 flex items-center gap-2 border-t border-white/15 pt-2 font-semibold">
        <span class="h-2.5 w-2.5 rounded-full" :class="teacherColor(tip.session.teacher_id).dot" />
        {{ teacherName(tip.session.teacher_id) }}
      </p>
      <p class="mt-2 text-xs text-gold-200">الطلاب ({{ num(tip.session.students.length) }})</p>
      <ul>
        <li v-for="l in tip.session.students" :key="l.id">{{ l.student }} {{ mark(l.status) }}</li>
      </ul>
      <p v-if="tip.session.status === 'cancelled'" class="mt-2 font-bold text-rose-300">ملغاة</p>
    </div>
  </div>
</template>
