<script setup>
// Creates sessions, or edits one (when `session` is given).
const props = defineProps({
  session: { type: Object, default: null },
  teachers: { type: Array, required: true },
  students: { type: Array, required: true },
  defaults: { type: Object, default: () => ({}) },
  api: { type: Function, required: true }
})
const emit = defineEmits(['close', 'saved'])

const s = props.session
const form = reactive({
  teacherId: s?.teacher_id || props.defaults.teacherId || '',
  startsAt: s ? toLocalInput(s.starts_at) : props.defaults.startsAt || '',
  duration: s?.duration_minutes || 30,
  link: s?.link || '',
  userIds: [...(props.defaults.userIds || [])],
  weeks: 4,
  cancelled: s?.status === 'cancelled'
})
const attendance = reactive(Object.fromEntries((s?.students || []).map((l) => [l.id, l.status])))
const search = ref('')
const error = ref('')
const busy = ref(false)
const confirming = ref(null) // 'one' | 'following'

const choices = computed(() => props.teachers.filter((t) => t.active || t.id === form.teacherId))
const found = computed(() => {
  const term = search.value.trim()
  return props.students.filter((u) => !term || u.name.includes(term) || u.phone.includes(term))
})
const picked = computed(() => props.students.filter((u) => form.userIds.includes(u.id)))
const full = computed(() => form.userIds.length >= 4)
const missing = computed(() => {
  if (!form.teacherId) return 'اختر المعلم'
  if (!form.startsAt) return 'حدد الموعد'
  if (!s && !form.userIds.length) return 'اختر طالبًا واحدًا على الأقل'
  return ''
})

async function run(action, done) {
  error.value = ''
  busy.value = true
  try {
    await action()
    if (done) emit('saved', done)
  } catch (e) {
    error.value = e.data?.message || 'حدث خطأ.'
  } finally {
    busy.value = false
  }
}

const slot = () => ({ teacherId: form.teacherId, duration: form.duration, link: form.link })

function save() {
  if (missing.value) return
  const start = new Date(form.startsAt)
  if (s) {
    run(
      () => props.api(`/api/admin/lessons/${s.session_id}`, {
        method: 'PATCH',
        body: { ...slot(), startsAt: start.toISOString(), cancelled: form.cancelled }
      }),
      'تم حفظ التعديلات.'
    )
  } else {
    run(
      () => props.api('/api/admin/lessons', {
        method: 'POST',
        body: {
          ...slot(),
          userIds: form.userIds,
          dates: Array.from({ length: form.weeks }, (_, i) => addDays(start, i * 7).toISOString())
        }
      }),
      form.weeks > 1 ? `تمت إضافة ${num(form.weeks)} حصص أسبوعية.` : 'تمت إضافة الحصة.'
    )
  }
}

// Attendance saves on tap and keeps the panel open for the next student.
const mark = (id, status) =>
  run(async () => {
    await props.api(`/api/admin/attendance/${id}`, { method: 'PATCH', body: { status } })
    attendance[id] = status
  })

const remove = () =>
  run(
    () => props.api(`/api/admin/lessons/${s.session_id}${confirming.value === 'following' ? '?following=1' : ''}`, { method: 'DELETE' }),
    'تم الحذف.'
  )

const toggle = (id) => {
  form.userIds = form.userIds.includes(id) ? form.userIds.filter((x) => x !== id) : full.value ? form.userIds : [...form.userIds, id]
}

const legend = 'mb-2 text-sm font-bold text-stone-700'
const ATTENDANCE = [['done', 'حضر', 'bg-green-600 text-white'], ['absent', 'غاب', 'bg-rose-600 text-white'], ['scheduled', '—', 'bg-stone-200 text-stone-700']]
</script>

<template>
  <AdminDrawer
    :title="s ? 'تفاصيل الحصة' : 'حصة جديدة'"
    :subtitle="s ? `${formatDay(new Date(s.starts_at))} · ${formatTime(s.starts_at)}` : 'اختر المعلم والموعد والطلاب'"
    @close="emit('close')">
    <form id="session-form" class="space-y-6" @submit.prevent="save">
      <fieldset v-if="s && s.status !== 'cancelled'">
        <legend :class="legend">الحضور <span class="font-normal text-stone-400">(يُحفظ فورًا)</span></legend>
        <ul class="divide-y divide-stone-100 rounded-2xl border border-stone-200">
          <li v-for="l in s.students" :key="l.id" class="flex items-center gap-3 p-3">
            <AdminAvatar :name="l.student" size="h-9 w-9 text-xs" />
            <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ l.student }}</span>
            <span class="flex rounded-xl bg-stone-100 p-1" role="group" :aria-label="`حضور ${l.student}`">
              <button
                v-for="[value, label, on] in ATTENDANCE"
                :key="value"
                type="button"
                :aria-pressed="attendance[l.id] === value"
                class="min-h-8 min-w-11 rounded-lg px-2.5 text-xs font-semibold transition"
                :class="attendance[l.id] === value ? on : 'text-stone-500 hover:text-stone-900'"
                @click="mark(l.id, value)">
                {{ label }}
              </button>
            </span>
          </li>
        </ul>
      </fieldset>

      <fieldset>
        <legend :class="legend">المعلم</legend>
        <p v-if="!choices.length" class="rounded-xl bg-gold-50 px-4 py-3 text-sm">أضف معلمًا أولًا من قسم «المعلمون».</p>
        <div class="grid grid-cols-2 gap-2">
          <label
            v-for="t in choices"
            :key="t.id"
            class="flex cursor-pointer items-center gap-2.5 rounded-2xl border p-2.5 transition has-focus-visible:outline-2 has-focus-visible:outline-green-600"
            :class="form.teacherId === t.id ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-stone-200 hover:border-green-300'">
            <input v-model="form.teacherId" type="radio" name="teacher" :value="t.id" class="sr-only" />
            <AdminAvatar :name="t.name" :tone="teacherColor(t.id).soft" size="h-9 w-9 text-xs" />
            <span class="truncate text-sm font-semibold">{{ t.name }}</span>
          </label>
        </div>
      </fieldset>

      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span :class="legend" class="block">الموعد</span>
          <input v-model="form.startsAt" type="datetime-local" required :class="ui.field" />
        </label>
        <fieldset>
          <legend :class="legend">المدة بالدقائق</legend>
          <div class="flex rounded-xl bg-stone-100 p-1">
            <label
              v-for="d in DURATIONS"
              :key="d"
              class="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition has-focus-visible:outline-2 has-focus-visible:outline-green-600"
              :class="form.duration === d ? 'bg-white text-green-700 shadow-sm' : 'text-stone-500'">
              <input v-model="form.duration" type="radio" name="duration" :value="d" class="sr-only" />
              {{ num(d) }}
            </label>
          </div>
        </fieldset>
      </div>

      <label v-if="!s" class="block">
        <span :class="legend" class="flex justify-between">
          <span>تكرار أسبوعي</span>
          <span class="text-green-600">{{ form.weeks === 1 ? 'مرة واحدة' : `${num(form.weeks)} أسابيع` }}</span>
        </span>
        <input v-model.number="form.weeks" type="range" min="1" max="12" class="w-full accent-green-600" />
      </label>

      <fieldset v-if="!s">
        <legend :class="legend">الطلاب <span class="font-normal text-stone-400">{{ num(form.userIds.length) }} من ٤</span></legend>
        <ul v-if="picked.length" class="mb-2 flex flex-wrap gap-2">
          <li v-for="u in picked" :key="u.id">
            <button type="button" class="flex items-center gap-1.5 rounded-full bg-green-600 py-1.5 pe-2.5 ps-3.5 text-sm text-white" :aria-label="`إزالة ${u.name}`" @click="toggle(u.id)">
              {{ u.name }} <Icon name="lucide:x" class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        </ul>
        <input v-model="search" type="search" placeholder="ابحث بالاسم أو الهاتف" aria-label="بحث عن طالب" :class="ui.field" />
        <ul class="mt-2 max-h-48 overflow-y-auto rounded-2xl border border-stone-200">
          <li v-for="u in found" :key="u.id">
            <button
              type="button"
              :aria-pressed="form.userIds.includes(u.id)"
              :disabled="full && !form.userIds.includes(u.id)"
              class="flex w-full items-center gap-3 px-3 py-2 text-start transition hover:bg-green-50 disabled:opacity-40"
              @click="toggle(u.id)">
              <AdminAvatar :name="u.name" size="h-8 w-8 text-xs" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ u.name }}</span>
                <span class="block text-xs text-stone-500">{{ num(u.age) }} سنة · {{ u.city }}</span>
              </span>
              <Icon v-if="form.userIds.includes(u.id)" name="lucide:check" class="h-5 w-5 text-green-600" aria-hidden="true" />
            </button>
          </li>
          <li v-if="!found.length" class="px-3 py-4 text-center text-sm text-stone-500">لا يوجد طلاب.</li>
        </ul>
      </fieldset>

      <label class="block">
        <span :class="legend" class="block">رابط الحصة <span class="font-normal text-stone-400">(اختياري، وإلا رابط المعلم)</span></span>
        <input v-model="form.link" type="url" dir="ltr" placeholder="https://zoom.us/…" :class="ui.field" />
      </label>

      <template v-if="s">
        <label class="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-200 p-4 text-sm font-semibold">
          إلغاء هذه الحصة
          <input v-model="form.cancelled" type="checkbox" class="h-5 w-5 accent-rose-600" />
        </label>

        <div class="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-sm">
          <div v-if="!confirming" class="flex flex-wrap justify-between gap-2 font-semibold text-rose-700">
            <button type="button" class="hover:underline" @click="confirming = 'one'">حذف هذه الحصة</button>
            <button type="button" class="hover:underline" @click="confirming = 'following'">حذف هذه وما بعدها</button>
          </div>
          <div v-else class="flex flex-wrap items-center justify-between gap-2">
            <p class="font-semibold text-rose-800">{{ confirming === 'one' ? 'حذف هذه الحصة نهائيًا؟' : 'حذف هذه وكل ما بعدها؟' }}</p>
            <span class="flex gap-2">
              <button type="button" :disabled="busy" class="min-h-9 rounded-lg bg-rose-600 px-4 font-semibold text-white" @click="remove">نعم، احذف</button>
              <button type="button" :class="ui.secondary" @click="confirming = null">تراجع</button>
            </span>
          </div>
        </div>
      </template>
    </form>

    <template #footer>
      <p v-if="error" role="alert" class="mb-3 flex items-center gap-2 rounded-xl bg-rose-100 px-3 py-2 text-sm text-rose-800">
        <Icon name="lucide:alert-triangle" class="h-4 w-4 shrink-0" aria-hidden="true" />{{ error }}
      </p>
      <div class="flex items-center gap-3">
        <button form="session-form" :disabled="busy || !!missing" :class="ui.primary" class="flex-1">
          <Icon v-if="busy" name="lucide:loader-circle" class="h-4 w-4 animate-spin" aria-hidden="true" />
          {{ s ? 'حفظ التعديلات' : 'إضافة' }}
        </button>
        <a v-if="s?.link" :href="s.link" target="_blank" rel="noopener noreferrer" :class="ui.secondary">
          <Icon name="lucide:video" class="h-4 w-4" aria-hidden="true" /> دخول
        </a>
      </div>
      <p v-if="missing" class="mt-2 text-center text-xs text-stone-500">{{ missing }}</p>
    </template>
  </AdminDrawer>
</template>
