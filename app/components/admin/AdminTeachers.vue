<script setup>
const props = defineProps({
  teachers: { type: Array, required: true },
  sessions: { type: Array, required: true }, // this month, not cancelled
  api: { type: Function, required: true }
})
const emit = defineEmits(['schedule', 'saved'])
const { toast } = useToasts()

const rows = computed(() =>
  props.teachers.map((t) => {
    const own = props.sessions.filter((s) => s.teacher_id === t.id)
    return {
      ...t,
      own,
      hours: own.reduce((n, s) => n + s.duration_minutes, 0) / 60,
      pupils: new Set(own.flatMap((s) => s.students.map((l) => l.user_id))).size
    }
  })
)

const form = ref(null) // the teacher being added or edited
// The public site is this address without "admin.".
const loginUrl = computed(() => {
  const url = useRequestURL()
  return `${url.protocol}//${url.host.replace(/^admin\./, '')}/teacher`
})
const error = ref('')
const busy = ref(false)

function edit(t) {
  error.value = ''
  form.value = t
    ? { id: t.id, name: t.name, gender: t.gender, phone: t.phone, meetingLink: t.meeting_link, active: t.active, hasLogin: t.has_login, password: '' }
    : { id: null, name: '', gender: 'female', phone: '', meetingLink: '', active: true, hasLogin: false, password: '' }
}

async function save() {
  error.value = ''
  busy.value = true
  const { id } = form.value
  try {
    await props.api(id ? `/api/admin/teachers/${id}` : '/api/admin/teachers', { method: id ? 'PUT' : 'POST', body: form.value })
    form.value = null
    toast('تم حفظ بيانات المعلم.')
    emit('saved')
  } catch (e) {
    error.value = e.data?.message || 'حدث خطأ.'
  } finally {
    busy.value = false
  }
}

// A teacher's month as text, to paste into WhatsApp.
async function copy(t) {
  const lines = t.own.map((s) => `${formatDay(new Date(s.starts_at))} ${formatTime(s.starts_at)} (${s.duration_minutes} د): ${s.students.map((l) => l.student).join('، ')}`)
  try {
    await navigator.clipboard.writeText(`جدول ${t.name}\n${lines.join('\n') || 'لا توجد حصص.'}`)
    toast(`تم نسخ جدول ${t.name}.`)
  } catch {
    toast('تعذّر النسخ.', 'error')
  }
}
</script>

<template>
  <div>
    <AdminEmpty v-if="!rows.length" :class="ui.card" icon="lucide:graduation-cap" title="أضف أول معلم" text="بعدها تستطيع جدولة الحصص ومتابعة ساعات كل معلم.">
      <button type="button" :class="ui.primary" @click="edit()">+ معلم جديد</button>
    </AdminEmpty>

    <ul v-else class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      <li v-for="t in rows" :key="t.id" :class="[ui.card, t.active ? '' : 'opacity-60']" class="flex flex-col p-5 transition hover:-translate-y-0.5">
        <div class="flex items-center gap-3">
          <AdminAvatar :name="t.name" :tone="teacherColor(t.id).soft" size="h-14 w-14 text-base" />
          <div class="min-w-0 flex-1">
            <h2 class="truncate font-bold">{{ t.name }}</h2>
            <p class="flex items-center gap-1.5 text-xs text-stone-500">
              <span class="h-2 w-2 rounded-full" :class="t.active ? 'bg-green-500' : 'bg-stone-400'" />
              {{ t.active ? 'نشط' : 'غير نشط' }} · {{ t.gender === 'male' ? 'معلم' : 'معلمة' }}
            </p>
          </div>
          <button type="button" :class="ui.icon" :aria-label="`تعديل ${t.name}`" @click="edit(t)">
            <Icon name="lucide:pencil" class="h-4 w-4" />
          </button>
        </div>

        <dl class="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-stone-100 rounded-2xl bg-stone-50 py-3 text-center">
          <div v-for="[label, value] in [['حصص', t.own.length], ['ساعات', t.hours], ['طلاب', t.pupils]]" :key="label">
            <dt class="text-xs text-stone-500">{{ label }}</dt>
            <dd class="text-xl font-bold">{{ num(value) }}</dd>
          </div>
        </dl>
        <p class="mt-2 text-center text-xs text-stone-400">خلال هذا الشهر</p>

        <p class="mt-3 flex items-center gap-2 text-xs" :class="t.has_login ? 'text-green-600' : 'text-stone-400'">
          <Icon :name="t.has_login ? 'lucide:key-round' : 'lucide:lock'" class="h-3.5 w-3.5" aria-hidden="true" />
          {{ t.has_login ? 'يستطيع الدخول' : 'بلا كلمة مرور' }}
        </p>

        <p v-if="!t.meeting_link" class="mt-3 flex items-center gap-2 rounded-xl bg-gold-50 px-3 py-2 text-xs text-gold-500">
          <Icon name="lucide:link" class="h-3.5 w-3.5" aria-hidden="true" /> لم يُضف رابط الحصة
        </p>

        <div class="mt-auto flex gap-2 pt-4">
          <button type="button" :class="ui.secondary" class="flex-1" @click="emit('schedule', t.id)">
            <Icon name="lucide:calendar-days" class="h-4 w-4" aria-hidden="true" /> الجدول
          </button>
          <button type="button" :class="ui.secondary" class="flex-1" @click="copy(t)">
            <Icon name="lucide:copy" class="h-4 w-4" aria-hidden="true" /> نسخ
          </button>
        </div>
      </li>
      <li>
        <button type="button" class="flex h-full min-h-44 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-stone-300 text-stone-500 transition hover:border-green-400 hover:bg-green-50 hover:text-green-600" @click="edit()">
          <Icon name="lucide:user-plus" class="h-7 w-7" aria-hidden="true" />
          <span class="font-bold">معلم جديد</span>
        </button>
      </li>
    </ul>

    <AdminDrawer v-if="form" :title="form.id ? 'تعديل معلم' : 'معلم جديد'" @close="form = null">
      <form id="teacher-form" class="space-y-5 text-sm font-bold text-stone-700" @submit.prevent="save">
        <label class="block">الاسم
          <input v-model="form.name" required autocomplete="off" :class="ui.field" class="mt-2" />
        </label>
        <fieldset>
          <legend class="mb-2">النوع</legend>
          <div class="flex rounded-xl bg-stone-100 p-1">
            <label v-for="[value, label] in [['female', 'معلمة'], ['male', 'معلم']]" :key="value" class="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-green-600" :class="form.gender === value ? 'bg-white text-green-700 shadow-sm' : 'text-stone-500'">
              <input v-model="form.gender" type="radio" name="gender" :value="value" class="sr-only" />{{ label }}
            </label>
          </div>
        </fieldset>
        <label class="block">الهاتف
          <input v-model="form.phone" type="tel" dir="ltr" :class="ui.field" class="mt-2" />
        </label>
        <label class="block">رابط الحصة
          <input v-model="form.meetingLink" type="url" dir="ltr" placeholder="https://zoom.us/…" :class="ui.field" class="mt-2" />
        </label>
        <label class="block">{{ form.hasLogin ? 'كلمة مرور جديدة' : 'كلمة مرور الدخول' }}
          <input v-model="form.password" type="text" autocomplete="off" dir="ltr" minlength="8" maxlength="100" :class="ui.field" class="mt-2" />
          <span class="mt-2 block text-xs font-normal leading-6 text-stone-500">
            {{ form.hasLogin ? 'اتركها فارغة للإبقاء على الحالية.' : 'اختيارية. بها يدخل المعلم لإضافة روابط حصصه.' }}
            يدخل برقم هاتفه من <bdi dir="ltr">{{ loginUrl }}</bdi>
          </span>
        </label>
        <label class="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-200 p-4">
          نشط ويستقبل حصصًا
          <input v-model="form.active" type="checkbox" class="h-5 w-5 accent-green-600" />
        </label>
      </form>
      <template #footer>
        <p v-if="error" role="alert" class="mb-3 rounded-xl bg-rose-100 px-3 py-2 text-sm text-rose-800">{{ error }}</p>
        <button form="teacher-form" :disabled="busy" :class="ui.primary" class="w-full">حفظ</button>
      </template>
    </AdminDrawer>
  </div>
</template>
