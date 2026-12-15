export const formatLesson = (value) =>
  new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(value))

// Last known lessons, kept on the device so they can be read offline.
export const LESSONS_KEY = 'sanaya-lessons'
