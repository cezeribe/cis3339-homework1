<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="site-header__content">
        <h1>Student Management System</h1>
        <nav class="site-nav" aria-label="Main navigation">
          <RouterLink to="/students">Students</RouterLink>
          <RouterLink to="/courses">Courses</RouterLink>
          <RouterLink to="/enrollments">Enrollments</RouterLink>
        </nav>
      </div>
    </header>

    <main class="page-content">
      <RouterView />
    </main>
  </div>
</template>
