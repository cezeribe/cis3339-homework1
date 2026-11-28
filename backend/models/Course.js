const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            trim: true,
            unique: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        versionKey: false
    }
);

module.exports = mongoose.model('Course', courseSchema);
