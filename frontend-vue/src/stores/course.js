import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as coursesApi from '../api/courses'

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([])
  const listLoading = ref(false)
  const addLoading = ref(false)
  const deletingCourseId = ref(null)
  const listError = ref('')

  async function fetchCourses() {
    listLoading.value = true
    listError.value = ''
    try {
      courses.value = await coursesApi.listCourses()
      return courses.value
    } catch (error) {
      listError.value = error.message
      throw error
    } finally {
      listLoading.value = false
    }
  }

  async function addCourse(course) {
    addLoading.value = true
    try {
      const response = await coursesApi.addCourse(course)
      try {
        await fetchCourses()
      } catch {
        // Keep the successful add result; listError reports the refresh failure.
      }
      return response
    } finally {
      addLoading.value = false
    }
  }

  async function deleteCourse(id) {
    if (deletingCourseId.value !== null) {
      throw new Error('A course deletion is already in progress.')
    }

    deletingCourseId.value = id
    try {
      const response = await coursesApi.deleteCourse(id)
      try {
        await fetchCourses()
      } catch {
        // Keep the successful delete result; listError reports the refresh failure.
      }
      return response
    } finally {
      deletingCourseId.value = null
    }
  }

  return {
    courses,
    listLoading,
    addLoading,
    deletingCourseId,
    listError,
    fetchCourses,
    addCourse,
    deleteCourse,
  }
})
