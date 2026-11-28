<script setup>
import { ref } from 'vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useStudentStore } from '../stores/student'

const studentStore = useStudentStore()
const addForm = ref({ name: '', id: '', phone: '', zip: '' })
const searchName = ref('')
const addSuccess = ref('')
const addError = ref('')
const searchError = ref('')
const searchNotFound = ref(false)
const deleteSuccess = ref('')
const deleteError = ref('')

async function addStudent() {
  addSuccess.value = ''
  addError.value = ''

  const student = {
    name: addForm.value.name.trim(),
    id: addForm.value.id.trim(),
    phone: addForm.value.phone.trim(),
    zip: addForm.value.zip.trim(),
  }

  if (Object.values(student).some((value) => !value)) {
    addError.value = 'Please complete all student fields.'
    return
  }

  try {
    const response = await studentStore.addStudent(student)
    addSuccess.value = response.message || 'Student added successfully.'
    addForm.value = { name: '', id: '', phone: '', zip: '' }
  } catch (error) {
    addError.value = error.message
  }
}

async function findStudent() {
  searchError.value = ''
  searchNotFound.value = false
  deleteSuccess.value = ''
  deleteError.value = ''

  const name = searchName.value.trim()
  if (!name) {
    searchError.value = 'Enter a student name to search.'
    return
  }

  try {
    await studentStore.findStudent(name)
  } catch (error) {
    if (error.status === 404) {
      searchNotFound.value = true
    } else {
      searchError.value = error.message
    }
  }
}

async function deleteStudent() {
  deleteSuccess.value = ''
  deleteError.value = ''

  try {
    const response = await studentStore.deleteStudent()
    deleteSuccess.value = response.message || 'Student deleted successfully.'
  } catch (error) {
    deleteError.value = error.message
  }
}
</script>

<template>
  <section aria-labelledby="students-heading">
    <h2 id="students-heading">Students</h2>
    <p>Add, search for, and delete students.</p>

    <div class="student-forms">
      <form class="student-form" @submit.prevent="addStudent">
        <h3>Add a student</h3>

        <label for="student-add-name">Name</label>
        <input
          id="student-add-name"
          v-model="addForm.name"
          name="name"
          type="text"
          autocomplete="name"
          required
        />

        <label for="student-add-id">Student ID</label>
        <input
          id="student-add-id"
          v-model="addForm.id"
          name="id"
          type="text"
          inputmode="text"
          required
        />

        <label for="student-add-phone">Phone</label>
        <input
          id="student-add-phone"
          v-model="addForm.phone"
          name="phone"
          type="text"
          autocomplete="tel"
          inputmode="tel"
          required
        />

        <label for="student-add-zip">ZIP</label>
        <input
          id="student-add-zip"
          v-model="addForm.zip"
          name="zip"
          type="text"
          autocomplete="postal-code"
          inputmode="text"
          required
        />

        <button type="submit" :disabled="studentStore.addLoading">
          {{ studentStore.addLoading ? 'Adding student…' : 'Add student' }}
        </button>
        <StatusMessage v-if="addSuccess" variant="success">
          {{ addSuccess }}
        </StatusMessage>
        <StatusMessage v-if="addError" variant="error">
          {{ addError }}
        </StatusMessage>
      </form>

      <div class="student-search">
        <form class="student-form" @submit.prevent="findStudent">
          <h3>Search for a student</h3>

          <label for="student-search-name">Student name</label>
          <input
            id="student-search-name"
            v-model="searchName"
            name="name"
            type="text"
            autocomplete="name"
            required
          />

          <button type="submit" :disabled="studentStore.searchLoading">
            {{ studentStore.searchLoading ? 'Searching…' : 'Search' }}
          </button>
          <StatusMessage v-if="studentStore.searchLoading">
            Searching for student…
          </StatusMessage>
          <StatusMessage v-if="searchNotFound">
            No student found with that name.
          </StatusMessage>
          <StatusMessage v-if="searchError" variant="error">
            {{ searchError }}
          </StatusMessage>
        </form>

        <section
          v-if="studentStore.student"
          class="student-result"
          aria-labelledby="student-result-heading"
          aria-live="polite"
        >
          <h3 id="student-result-heading">Student information</h3>
          <dl>
            <div>
              <dt>Name</dt>
              <dd>{{ studentStore.student.name }}</dd>
            </div>
            <div>
              <dt>Student ID</dt>
              <dd>{{ studentStore.student.id }}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{{ studentStore.student.phone }}</dd>
            </div>
            <div>
              <dt>ZIP</dt>
              <dd>{{ studentStore.student.zip }}</dd>
            </div>
          </dl>

          <button
            type="button"
            class="button-danger"
            :disabled="studentStore.deleteLoading"
            @click="deleteStudent"
          >
            {{ studentStore.deleteLoading ? 'Deleting student…' : 'Delete student' }}
          </button>
          <StatusMessage v-if="studentStore.deleteLoading">
            Deleting student…
          </StatusMessage>
        </section>

        <StatusMessage v-if="deleteSuccess" variant="success">
          {{ deleteSuccess }}
        </StatusMessage>
        <StatusMessage v-if="deleteError" variant="error">
          {{ deleteError }}
        </StatusMessage>
      </div>
    </div>
  </section>
</template>
