<script setup>
useSeoMeta({ title: 'بدون اتصال — سنـايا أكاديمي', robots: 'noindex' })

const lessons = ref([])
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(LESSONS_KEY)) || []
    lessons.value = saved.filter((l) => new Date(l.starts_at) > new Date(Date.now() - 3_600_000))
  } catch {}
})
</script>

<template>
  <section class="min-h-dvh bg-sand-50 px-5 pb-20 pt-32 text-center">
    <div class="mx-auto max-w-md">
      <h1 class="text-2xl font-bold text-green-700">لا يوجد اتصال بالإنترنت</h1>
      <p class="mt-3 text-ink-soft">
        {{ lessons.length ? 'هذه آخر مواعيد محفوظة على جهازك:' : 'أعد المحاولة عند عودة الاتصال.' }}
      </p>
      <ul v-if="lessons.length" class="mt-6 space-y-3 text-right">
        <li v-for="lesson in lessons" :key="lesson.id" class="rounded-2xl border border-gold-200 bg-white p-4">
          <span class="block font-semibold">{{ formatLesson(lesson.starts_at) }}</span>
          <span class="text-sm text-ink-muted">{{ lesson.teacher }}</span>
        </li>
      </ul>
      <a href="/" class="sanaya-focus mt-8 inline-block rounded-full bg-green-600 px-6 py-3 font-semibold text-sand-50">
        الصفحة الرئيسية
      </a>
    </div>
  </section>
</template>
