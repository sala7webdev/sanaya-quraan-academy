<script setup>
const props = defineProps({ students: { type: Array, required: true } })
const emit = defineEmits(['add'])

const search = ref('')
const filter = ref('all')
const FILTERS = [
  ['all', 'الكل', () => true],
  ['idle', 'بلا حصص قادمة', (u) => !u.upcoming],
  ['absent', 'لديهم غياب', (u) => u.absent > 0]
]

const rows = computed(() => {
  const term = search.value.trim()
  const match = FILTERS.find(([id]) => id === filter.value)[2]
  return props.students.filter((u) => match(u) && (!term || [u.name, u.phone, u.city].some((v) => v.includes(term))))
})
const count = (test) => props.students.filter(test).length
const rate = (u) => (u.done + u.absent ? Math.round((u.done / (u.done + u.absent)) * 100) : null)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center gap-3">
      <label class="relative min-w-0 flex-1 basis-64">
        <span class="sr-only">بحث</span>
        <Icon name="lucide:search" class="pointer-events-none absolute start-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
        <input v-model="search" type="search" placeholder="ابحث بالاسم أو الهاتف أو المدينة" :class="ui.field" class="ps-10" />
      </label>
      <div class="flex flex-wrap gap-2" role="group" aria-label="تصفية الطلاب">
        <button
          v-for="[id, label, test] in FILTERS"
          :key="id"
          type="button"
          :aria-pressed="filter === id"
          class="min-h-10 rounded-full border px-4 text-sm font-semibold transition"
          :class="filter === id ? 'border-green-600 bg-green-600 text-white' : 'border-stone-200 bg-white text-stone-600 hover:border-green-300'"
          @click="filter = id">
          {{ label }} <span class="opacity-60">{{ num(count(test)) }}</span>
        </button>
      </div>
    </div>

    <div :class="ui.card" class="mt-4 overflow-hidden">
      <AdminEmpty v-if="!rows.length" icon="lucide:users" :title="students.length ? 'لا نتائج' : 'لا يوجد طلاب بعد'" :text="students.length ? 'جرّب بحثًا أو تصفية أخرى.' : 'يظهر الطلاب هنا بعد تسجيلهم في الموقع.'" />
      <ul v-else class="divide-y divide-stone-100">
        <li v-for="u in rows" :key="u.id" class="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 p-4 transition hover:bg-stone-50 lg:grid-cols-[auto_1.5fr_repeat(3,5rem)_8rem_auto]">
          <AdminAvatar :name="u.name" size="h-11 w-11 text-sm" />
          <div class="min-w-0">
            <p class="truncate font-bold">{{ u.name }}</p>
            <p class="text-xs text-stone-500">{{ num(u.age) }} سنة · {{ u.city }}</p>
            <p class="text-xs text-stone-500"><bdi dir="ltr">{{ u.phone }}</bdi></p>
          </div>
          <dl class="order-last col-span-3 flex gap-6 text-sm lg:order-none lg:contents">
            <div v-for="[label, value] in [['قادمة', u.upcoming], ['حضر', u.done], ['غاب', u.absent]]" :key="label" class="text-center">
              <dt class="text-xs text-stone-400">{{ label }}</dt>
              <dd class="font-bold" :class="label === 'قادمة' && !value ? 'text-gold-500' : ''">{{ num(value) }}</dd>
            </div>
            <div class="min-w-24 flex-1 self-center">
              <dt class="sr-only">نسبة الحضور</dt>
              <dd v-if="rate(u) !== null" class="flex items-center gap-2 text-xs text-stone-500">
                <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-green-100"><span class="block h-full rounded-full bg-green-500" :style="{ width: `${rate(u)}%` }" /></span>
                {{ num(rate(u)) }}٪
              </dd>
              <dd v-else class="text-center text-xs text-stone-300">—</dd>
            </div>
          </dl>
          <div class="flex gap-1">
            <a :href="`https://wa.me/${u.phone}`" target="_blank" rel="noopener noreferrer" :class="ui.icon" :aria-label="`واتساب ${u.name}`">
              <Icon name="lucide:message-circle" class="h-5 w-5" />
            </a>
            <button type="button" :class="ui.icon" :aria-label="`حصة جديدة لـ ${u.name}`" @click="emit('add', { userIds: [u.id] })">
              <Icon name="lucide:calendar-plus" class="h-5 w-5" />
            </button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
