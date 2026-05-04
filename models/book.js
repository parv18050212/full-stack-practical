const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    genre: { type: String, required: true },
    publishedDate: { type: Date, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true }
});

module.exports = mongoose.model('Book', bookSchema);
