import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as enrollmentsApi from '../api/enrollments'
import * as coursesApi from '../api/courses'

export const useEnrollmentStore = defineStore('enrollments', () => {
  const students = ref([])
  const courses = ref([])
  const roster = ref([])
  const selectorsLoading = ref(false)
  const enrollmentLoading = ref(false)
  const rosterLoading = ref(false)
  const selectorsError = ref('')
  const rosterError = ref('')

  async function fetchSelectors() {
    selectorsLoading.value = true
    selectorsError.value = ''
    try {
      const [studentOptions, courseOptions] = await Promise.all([
        enrollmentsApi.listStudents(),
        coursesApi.listCourses(),
      ])
      students.value = studentOptions
      courses.value = courseOptions
      return { students: studentOptions, courses: courseOptions }
    } catch (error) {
      selectorsError.value = error.message
      throw error
    } finally {
      selectorsLoading.value = false
    }
  }

  async function fetchRoster(courseId) {
    rosterLoading.value = true
    rosterError.value = ''
    roster.value = []
    try {
      roster.value = await enrollmentsApi.listCourseStudents(courseId)
      return roster.value
    } catch (error) {
      rosterError.value = error.message
      throw error
    } finally {
      rosterLoading.value = false
    }
  }

  async function enrollStudent(studentId, courseId) {
    enrollmentLoading.value = true
    rosterError.value = ''
    try {
      const response = await enrollmentsApi.enrollStudent(studentId, courseId)
      try {
        await fetchRoster(courseId)
      } catch {
        // The roster error remains visible while the successful enrollment is retained.
      }
      return response
    } finally {
      enrollmentLoading.value = false
    }
  }

  return {
    students,
    courses,
    roster,
    selectorsLoading,
    enrollmentLoading,
    rosterLoading,
    selectorsError,
    rosterError,
    fetchSelectors,
    fetchRoster,
    enrollStudent,
  }
})
