const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const Book = require('./models/book');
const { get } = require('node:http');

const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/bookApp');


app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));


app.use(session({
    secret: 'mysecret',
    resave: false,
    saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.get('/', (req, res) => {
    res.render('users/register');
});

app.get('/register', (req, res) => {
    res.render('users/register');
});

app.post('/register', async (req, res) => {
    try {
        const { username, password, favoriteAuthor } = req.body;
        const user = new User({ username, favoriteAuthor });
        await User.register(user, password);
        res.redirect('/login');
    } catch (err) {
        console.error(err);
        res.redirect('/register');
    }
});

app.get('/login', (req, res) => {
    res.render('users/login');
});

app.post('/login', passport.authenticate('local', {
    successRedirect: '/books',
    failureRedirect: '/login'
}));

app.get('/logout', (req, res) => {
    req.logout(() => {
        res.redirect('/login');
    });
});
// GET /books
app.get('/books', async (req, res) => {
    try {
        const books = await Book.find({});
        res.render('books/index', { books });
    } catch (err) {
        console.error(err);
        res.redirect('/');
    }
});
// GET /book/new
app.get('/book/new', (req, res) => {
    res.render('books/new');
});
// POST /book
app.post('/book', async (req, res) => {
    try {
        const { title, author, description } = req.body;
        const book = new Book({ title, author, description });
        await book.save();
        res.redirect('/books');
    } catch (err) {
        console.error(err);
        res.redirect('/book/new');
    }
});
// GET /books/:id
app.get('/books/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        res.render('books/show', { book });
    } catch (err) {
        console.error(err);
        res.redirect('/books');
    }
});

// GET /books/:id/edit
app.get('/books/:id/edit', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        res.render('books/edit', { book });
    } catch (err) {
        console.error(err);
        res.redirect('/books');
    }
});

// PUT /books/:id
app.put('/books/:id', async (req, res) => {
    try {
        const { title, author, description } = req.body;
        const book = await Book.findByIdAndUpdate(req.params.id, { title, author, description }, { new: true });
        res.redirect(`/books/${book._id}`);
    } catch (err) {
        console.error(err);
        res.redirect(`/books/${req.params.id}/edit`);
    }
});
// DELETE /books/:id
app.delete('/books/:id', async (req, res) => {
    try {
        await Book.findByIdAndDelete(req.params.id);
        res.redirect('/books');
    } catch (err) {
        console.error(err);
        res.redirect('/books');
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});