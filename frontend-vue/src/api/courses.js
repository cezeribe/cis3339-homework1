import { requestJson } from './client'

export function listCourses() {
  return requestJson('/courses', undefined, 'GET')
}

export function addCourse(course) {
  return requestJson('/add-course', course)
}

export function deleteCourse(id) {
  return requestJson(`/courses/${encodeURIComponent(id)}`, undefined, 'DELETE')
}
