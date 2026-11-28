const path = require('node:path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const apiRouter = express.Router();
const frontendDistPath = path.resolve(__dirname, '..', 'frontend-vue', 'dist');
app.use(cors());
app.use(express.json());

function isRequestBody(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function studentResponse(student) {
    return {
        name: student.name,
        id: student.id,
        phone: student.phone,
        zip: student.zip
    };
}

function sendEndpointError(error, operation, res) {
    if (error.code === 11000) {
        return res.status(409).json({ error: 'A student with this ID already exists' });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid student data' });
    }

    console.error(`Error ${operation}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
}

function courseResponse(course) {
    return {
        id: course.id,
        name: course.name
    };
}

function sendCourseEndpointError(error, operation, res) {
    if (error.code === 11000) {
        return res.status(409).json({ error: 'A course with this ID already exists' });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid course data' });
    }

    console.error(`Error ${operation}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
}

function sendEnrollmentEndpointError(error, operation, res) {
    if (error.code === 11000) {
        return res.status(409).json({ error: 'This student is already enrolled in this course' });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid enrollment data' });
    }

    console.error(`Error ${operation}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
}

apiRouter.get('/students', async (req, res) => {
    try {
        const students = await Student.find().sort({ id: 1 }).exec();
        return res.json(students.map(studentResponse));
    } catch (error) {
        return sendEndpointError(error, 'listing students', res);
    }
});

apiRouter.post('/enrollments', async (req, res) => {
    if (
        !isRequestBody(req.body) ||
        typeof req.body.studentId !== 'string' ||
        !req.body.studentId.trim() ||
        typeof req.body.courseId !== 'string' ||
        !req.body.courseId.trim()
    ) {
        return res.status(400).json({ error: 'Student ID and course ID are required' });
    }

    try {
        const studentId = req.body.studentId.trim();
        const courseId = req.body.courseId.trim();
        const student = await Student.findOne({ id: studentId }).exec();
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const course = await Course.findOne({ id: courseId }).exec();
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        await Enrollment.create({ student: student._id, course: course._id });
        return res.status(201).json({
            message: 'Student enrolled successfully',
            enrollment: {
                studentId: student.id,
                courseId: course.id
            }
        });
    } catch (error) {
        return sendEnrollmentEndpointError(error, 'creating enrollment', res);
    }
});

apiRouter.get('/courses/:id/students', async (req, res) => {
    if (typeof req.params.id !== 'string' || !req.params.id.trim()) {
        return res.status(400).json({ error: 'Course ID is required' });
    }

    try {
        const course = await Course.findOne({ id: req.params.id.trim() }).exec();
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        const enrollments = await Enrollment.find({ course: course._id })
            .populate('student')
            .exec();
        return res.json(
            enrollments
                .filter((enrollment) => enrollment.student)
                .map((enrollment) => studentResponse(enrollment.student))
        );
    } catch (error) {
        return sendEnrollmentEndpointError(error, 'listing course roster', res);
    }
});

apiRouter.get('/courses', async (req, res) => {
    try {
        const courses = await Course.find().sort({ id: 1 }).exec();
        return res.json(courses.map(courseResponse));
    } catch (error) {
        return sendCourseEndpointError(error, 'listing courses', res);
    }
});

apiRouter.post('/add-course', async (req, res) => {
    if (!isRequestBody(req.body)) {
        return res.status(400).json({ error: 'Course details are required' });
    }

    const course = {};
    for (const field of ['id', 'name']) {
        const value = req.body[field];
        if (typeof value !== 'string' || !value.trim()) {
            return res.status(400).json({
                error: 'Course ID and course name are required as non-empty strings'
            });
        }
        course[field] = value.trim();
    }

    try {
        const createdCourse = await Course.create(course);
        return res.status(201).json({
            message: 'Course added successfully',
            course: courseResponse(createdCourse)
        });
    } catch (error) {
        return sendCourseEndpointError(error, 'adding course', res);
    }
});

apiRouter.delete('/courses/:id', async (req, res) => {
    if (typeof req.params.id !== 'string' || !req.params.id.trim()) {
        return res.status(400).json({ error: 'Course ID is required' });
    }

    try {
        const id = req.params.id.trim();
        const course = await Course.findOne({ id }).exec();
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        await Enrollment.deleteMany({ course: course._id }).exec();
        await Course.deleteOne({ _id: course._id }).exec();

        return res.json({
            message: 'Course deleted successfully',
            course: courseResponse(course)
        });
    } catch (error) {
        return sendEnrollmentEndpointError(error, 'deleting course and enrollments', res);
    }
});

apiRouter.post('/find-student', async (req, res) => {
    if (!isRequestBody(req.body) || typeof req.body.name !== 'string' || !req.body.name.trim()) {
        return res.status(400).json({ error: 'Student name is required' });
    }

    try {
        const name = req.body.name.trim();
        const student = await Student.findOne({ name }).exec();
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        return res.json(studentResponse(student));
    } catch (error) {
        return sendEndpointError(error, 'finding student', res);
    }
});

apiRouter.post('/add-student', async (req, res) => {
    if (!isRequestBody(req.body)) {
        return res.status(400).json({ error: 'Student details are required' });
    }

    const fields = ['name', 'id', 'phone', 'zip'];
    const student = {};
    for (const field of fields) {
        const value = req.body[field];
        if (typeof value !== 'string' || !value.trim()) {
            return res.status(400).json({
                error: `All fields (name, id, phone, zip) are required as non-empty strings`
            });
        }
        student[field] = value.trim();
    }

    try {
        const createdStudent = await Student.create(student);
        return res.status(201).json({
            message: 'Student added successfully',
            student: studentResponse(createdStudent)
        });
    } catch (error) {
        return sendEndpointError(error, 'adding student', res);
    }
});

apiRouter.post('/delete-student', async (req, res) => {
    if (!isRequestBody(req.body) || typeof req.body.id !== 'string' || !req.body.id.trim()) {
        return res.status(400).json({ error: 'Student ID is required' });
    }

    try {
        const id = req.body.id.trim();
        const student = await Student.findOne({ id }).exec();
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        await Enrollment.deleteMany({ student: student._id }).exec();
        await Student.deleteOne({ _id: student._id }).exec();

        return res.json({
            message: 'Student deleted successfully',
            student: studentResponse(student)
        });
    } catch (error) {
        return sendEnrollmentEndpointError(error, 'deleting student and enrollments', res);
    }
});

apiRouter.use((req, res) => {
    return res.status(404).json({ error: 'API endpoint not found' });
});

app.use('/api', apiRouter);
app.use(express.static(frontendDistPath));
app.get('/{*path}', (req, res, next) => {
    if (!req.accepts('html')) {
        return next();
    }

    return res.sendFile(path.join(frontendDistPath, 'index.html'), (error) => {
        if (error) {
            return next(error);
        }
    });
});

app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Request body must contain valid JSON' });
    }

    console.error('Unhandled request error:', error);
    return res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        console.error('Startup failed: MONGODB_URI is missing from backend/.env.');
        process.exit(1);
    }

    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        console.error('Startup failed: PORT must be a valid TCP port number.');
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);
        await Student.init();
        await Course.init();
        await Enrollment.init();

        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error(
            'Startup failed: Could not connect to MongoDB or initialize model indexes.',
            error.message
        );
        process.exit(1);
    }
}

startServer();
