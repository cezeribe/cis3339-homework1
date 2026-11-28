# Backend setup

The backend uses MongoDB Community Edition running locally. From the project root, start the MongoDB service, then run:

```bash
cd backend
npm install
npm start
```

The server loads configuration from `backend/.env` regardless of the current working directory. The supplied local configuration connects to `mongodb://127.0.0.1:27017/cis3339_homework1` on port `3000`.

On startup, the backend connects to MongoDB and initializes the Student collection and unique student-ID index automatically. No database setup, migration, import, or seed command is needed. The legacy `students.json` file is not read or imported; MongoDB starts without those JSON records.

The course endpoints are `POST /add-course` (`{ "id": "...", "name": "..." }`), `GET /courses`, and `DELETE /courses/:id`. The Course collection and unique course-ID index are also initialized automatically.

Enrollment uses `GET /students` and `GET /courses` to populate selectors, `POST /enrollments` with `{ "studentId": "...", "courseId": "..." }` to enroll a student, and `GET /courses/:id/students` to retrieve a course roster. The Enrollment collection and unique student/course index initialize automatically. Deleting a student with `POST /delete-student` (`{ "id": "..." }`) or a course with `DELETE /courses/:id` removes its associated enrollments using MongoDB references; the implementation does not require replica-set transactions.
