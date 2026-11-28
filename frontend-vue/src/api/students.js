import { requestJson } from './client'

export function addStudent(student) {
  return requestJson('/add-student', student)
}

export function findStudent(name) {
  return requestJson('/find-student', { name })
}

export function deleteStudent(id) {
  return requestJson('/delete-student', { id })
}
