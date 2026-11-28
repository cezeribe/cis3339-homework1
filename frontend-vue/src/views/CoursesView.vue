<script setup>
import { onMounted, ref } from 'vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useCourseStore } from '../stores/course'

const courseStore = useCourseStore()
const courseForm = ref({ id: '', name: '' })
const addSuccess = ref('')
const addError = ref('')
const deleteSuccess = ref('')
const deleteError = ref('')

onMounted(() => {
  courseStore.fetchCourses().catch(() => {})
})

async function addCourse() {
  addSuccess.value = ''
  addError.value = ''
  deleteSuccess.value = ''
  deleteError.value = ''

  const course = {
    id: courseForm.value.id.trim(),
    name: courseForm.value.name.trim(),
  }

  if (!course.id || !course.name) {
    addError.value = 'Enter both a course ID and course name.'
    return
  }

  try {
    const response = await courseStore.addCourse(course)
    addSuccess.value = response.message || 'Course added successfully.'
    courseForm.value = { id: '', name: '' }
  } catch (error) {
    addError.value = error.message
  }
}

async function deleteCourse(id) {
  deleteSuccess.value = ''
  deleteError.value = ''
  addSuccess.value = ''

  try {
    const response = await courseStore.deleteCourse(id)
    deleteSuccess.value = response.message || 'Course deleted successfully.'
  } catch (error) {
    deleteError.value = error.message
  }
}
</script>

<template>
  <section aria-labelledby="courses-heading">
    <h2 id="courses-heading">Courses</h2>
    <p>Add, view, and delete courses.</p>

    <div class="course-layout">
      <form class="course-form" @submit.prevent="addCourse">
        <h3>Add a course</h3>

        <label for="course-id">Course ID</label>
        <input
          id="course-id"
          v-model="courseForm.id"
          name="id"
          type="text"
          required
        />

        <label for="course-name">Course name</label>
        <input
          id="course-name"
          v-model="courseForm.name"
          name="name"
          type="text"
          required
        />

        <button type="submit" :disabled="courseStore.addLoading">
          {{ courseStore.addLoading ? 'Adding course…' : 'Add course' }}
        </button>
        <StatusMessage v-if="courseStore.addLoading">
          Adding course…
        </StatusMessage>
        <StatusMessage v-if="addSuccess" variant="success">
          {{ addSuccess }}
        </StatusMessage>
        <StatusMessage v-if="addError" variant="error">
          {{ addError }}
        </StatusMessage>
      </form>

      <section class="course-list" aria-labelledby="course-list-heading" aria-live="polite">
        <div class="course-list__heading">
          <h3 id="course-list-heading">All courses</h3>
          <button
            type="button"
            class="button-secondary"
            :disabled="courseStore.listLoading"
            @click="courseStore.fetchCourses().catch(() => {})"
          >
            {{ courseStore.listLoading ? 'Refreshing…' : 'Refresh' }}
          </button>
        </div>

        <StatusMessage v-if="courseStore.listLoading">
          Loading courses…
        </StatusMessage>
        <template v-else>
          <StatusMessage v-if="courseStore.listError" variant="error">
            {{ courseStore.listError }}
          </StatusMessage>
          <StatusMessage v-else-if="courseStore.courses.length === 0">
            No courses yet. Add a course to get started.
          </StatusMessage>
          <ul v-else class="course-list__items">
            <li v-for="course in courseStore.courses" :key="course.id" class="course-item">
              <div class="course-item__details">
                <h4>{{ course.name }}</h4>
                <p>Course ID: {{ course.id }}</p>
              </div>
              <button
                type="button"
                class="button-danger"
                :disabled="courseStore.deletingCourseId !== null"
                :aria-label="`Delete course ${course.name} (${course.id})`"
                @click="deleteCourse(course.id)"
              >
                {{
                  courseStore.deletingCourseId === course.id
                    ? 'Deleting…'
                    : 'Delete'
                }}
              </button>
            </li>
          </ul>
        </template>

        <StatusMessage v-if="courseStore.deletingCourseId !== null">
          Deleting course…
        </StatusMessage>
        <StatusMessage v-if="deleteSuccess" variant="success">
          {{ deleteSuccess }}
        </StatusMessage>
        <StatusMessage v-if="deleteError" variant="error">
          {{ deleteError }}
        </StatusMessage>
      </section>
    </div>
  </section>
</template>
