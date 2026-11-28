import { requestJson } from './client'

export function listStudents() {
  return requestJson('/students', undefined, 'GET')
}

export function enrollStudent(studentId, courseId) {
  return requestJson('/enrollments', { studentId, courseId })
}

export function listCourseStudents(courseId) {
  return requestJson(
    `/courses/${encodeURIComponent(courseId)}/students`,
    undefined,
    'GET',
  )
}
