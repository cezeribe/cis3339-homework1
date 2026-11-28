<script setup>
import { onMounted, ref } from 'vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useEnrollmentStore } from '../stores/enrollment'

const enrollmentStore = useEnrollmentStore()
const selectedStudentId = ref('')
const selectedCourseId = ref('')
const enrollmentSuccess = ref('')
const enrollmentError = ref('')
const rosterSuccess = ref('')

onMounted(async () => {
  try {
    const options = await enrollmentStore.fetchSelectors()
    if (!options.students.some((student) => student.id === selectedStudentId.value)) {
      selectedStudentId.value = ''
    }
    if (!options.courses.some((course) => course.id === selectedCourseId.value)) {
      selectedCourseId.value = ''
    }
  } catch {
    // The store exposes the selector error to the page.
  }
})

async function submitEnrollment() {
  enrollmentSuccess.value = ''
  enrollmentError.value = ''
  rosterSuccess.value = ''

  const studentId = selectedStudentId.value.trim()
  const courseId = selectedCourseId.value.trim()
  if (!studentId || !courseId) {
    enrollmentError.value = 'Select both a student and a course.'
    return
  }

  try {
    const response = await enrollmentStore.enrollStudent(studentId, courseId)
    enrollmentSuccess.value = response.message || 'Student enrolled successfully.'
    if (!enrollmentStore.rosterError) {
      const course = enrollmentStore.courses.find((item) => item.id === courseId)
      if (course) {
        rosterSuccess.value = `Showing roster for ${course.name} (${course.id}).`
      }
    }
  } catch (error) {
    enrollmentError.value = error.message
  }
}

async function viewRoster() {
  rosterSuccess.value = ''
  enrollmentError.value = ''

  const courseId = selectedCourseId.value.trim()
  if (!courseId) {
    enrollmentError.value = 'Select a course to view its roster.'
    return
  }

  try {
    await enrollmentStore.fetchRoster(courseId)
    const course = enrollmentStore.courses.find((item) => item.id === courseId)
    rosterSuccess.value = `Showing roster for ${course.name} (${course.id}).`
  } catch {
    // The store exposes the roster error to the page.
  }
}
</script>

<template>
  <section aria-labelledby="enrollments-heading">
    <h2 id="enrollments-heading">Enrollments</h2>
    <p>Enroll students and view course rosters.</p>

    <StatusMessage v-if="enrollmentStore.selectorsLoading">
      Loading students and courses…
    </StatusMessage>
    <StatusMessage v-else-if="enrollmentStore.selectorsError" variant="error">
      {{ enrollmentStore.selectorsError }}
    </StatusMessage>

    <div v-else class="enrollment-layout">
      <form class="enrollment-form" @submit.prevent="submitEnrollment">
        <h3>Enroll a student</h3>

        <label for="enrollment-student">Student</label>
        <select
          id="enrollment-student"
          v-model="selectedStudentId"
          name="studentId"
          required
          :disabled="enrollmentStore.enrollmentLoading || enrollmentStore.students.length === 0"
        >
          <option value="" disabled>Select a student</option>
          <option v-for="student in enrollmentStore.students" :key="student.id" :value="student.id">
            {{ student.name }} ({{ student.id }})
          </option>
        </select>

        <label for="enrollment-course">Course</label>
        <select
          id="enrollment-course"
          v-model="selectedCourseId"
          name="courseId"
          required
          :disabled="enrollmentStore.enrollmentLoading || enrollmentStore.courses.length === 0"
          @change="rosterSuccess = ''"
        >
          <option value="" disabled>Select a course</option>
          <option v-for="course in enrollmentStore.courses" :key="course.id" :value="course.id">
            {{ course.name }} ({{ course.id }})
          </option>
        </select>

        <div class="enrollment-form__actions">
          <button type="submit" :disabled="enrollmentStore.enrollmentLoading">
            {{ enrollmentStore.enrollmentLoading ? 'Enrolling…' : 'Enroll student' }}
          </button>
          <button
            type="button"
            class="button-secondary"
            :disabled="
              enrollmentStore.rosterLoading ||
              enrollmentStore.enrollmentLoading ||
              !selectedCourseId
            "
            @click="viewRoster"
          >
            {{ enrollmentStore.rosterLoading ? 'Loading roster…' : 'View roster' }}
          </button>
        </div>

        <StatusMessage v-if="enrollmentStore.enrollmentLoading">
          Saving enrollment…
        </StatusMessage>
        <StatusMessage v-if="enrollmentStore.students.length === 0">
          No students are available. Add a student before enrolling.
        </StatusMessage>
        <StatusMessage v-if="enrollmentStore.courses.length === 0">
          No courses are available. Add a course before enrolling.
        </StatusMessage>
        <StatusMessage v-if="enrollmentSuccess" variant="success">
          {{ enrollmentSuccess }}
        </StatusMessage>
        <StatusMessage v-if="enrollmentError" variant="error">
          {{ enrollmentError }}
        </StatusMessage>
        <StatusMessage v-if="enrollmentStore.rosterError" variant="error">
          Enrollment was saved, but the roster could not be refreshed:
          {{ enrollmentStore.rosterError }}
        </StatusMessage>
      </form>

      <section class="enrollment-roster" aria-labelledby="roster-heading" aria-live="polite">
        <h3 id="roster-heading">Course roster</h3>
        <StatusMessage v-if="enrollmentStore.rosterLoading">
          Loading roster…
        </StatusMessage>
        <template v-else-if="enrollmentStore.rosterError">
          <StatusMessage variant="error">
            {{ enrollmentStore.rosterError }}
          </StatusMessage>
        </template>
        <template v-else-if="rosterSuccess">
          <StatusMessage>{{ rosterSuccess }}</StatusMessage>
          <StatusMessage v-if="enrollmentStore.roster.length === 0">
            No students are enrolled in this course yet.
          </StatusMessage>
          <ul v-else class="roster-list">
            <li v-for="student in enrollmentStore.roster" :key="student.id">
              <span>{{ student.name }}</span>
              <span class="roster-list__id">Student ID: {{ student.id }}</span>
            </li>
          </ul>
        </template>
        <StatusMessage v-else>
          Select a course and choose “View roster” to see enrolled students.
        </StatusMessage>
      </section>
    </div>
  </section>
</template>
