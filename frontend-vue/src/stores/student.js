import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as studentsApi from '../api/students'

export const useStudentStore = defineStore('students', () => {
  const student = ref(null)
  const addLoading = ref(false)
  const searchLoading = ref(false)
  const deleteLoading = ref(false)

  async function addStudent(studentDetails) {
    addLoading.value = true
    try {
      return await studentsApi.addStudent(studentDetails)
    } finally {
      addLoading.value = false
    }
  }

  async function findStudent(name) {
    student.value = null
    searchLoading.value = true
    try {
      student.value = await studentsApi.findStudent(name)
      return student.value
    } finally {
      searchLoading.value = false
    }
  }

  async function deleteStudent() {
    if (!student.value) {
      throw new Error('No student is currently displayed.')
    }

    deleteLoading.value = true
    try {
      const response = await studentsApi.deleteStudent(student.value.id)
      student.value = null
      return response
    } finally {
      deleteLoading.value = false
    }
  }

  return {
    student,
    addLoading,
    searchLoading,
    deleteLoading,
    addStudent,
    findStudent,
    deleteStudent,
  }
})
