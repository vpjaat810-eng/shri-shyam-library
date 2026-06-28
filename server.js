const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');

const app = express();

/* ================= DATABASE ================= */

mongoose.connect(
  'mongodb+srv://vpjaat810_db_user:Library12345@cluster0.rvtoxdb.mongodb.net/shyamLibrary?retryWrites=true&w=majority&appName=Cluster0'
)
.then(() => console.log('DB Connected'))
.catch(err => console.log(err));

/* ================= MODELS ================= */

const UserSchema = new mongoose.Schema({
  fullName: String,
  mobile: { type: String, unique: true },
  email: String,
  pin: String,
  studentID: String,
  categories: [String],
  gender: String,
  role: { type: String, default: 'student' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

const Booking = mongoose.model('Booking', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  seatNo: String,
  shift: String,
  startDate: String,
  endDate: String,
  status: { type: String, default: "Pending" },
  utr: String
}));

/* ================= SETTINGS ================= */

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'shyam-secret',
  resave: false,
  saveUninitialized: false
}));

/* ================= MIDDLEWARE ================= */

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect('/login');
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.userId) return res.redirect('/login');
  if (req.session.role !== 'admin') return res.redirect('/dashboard');
  next();
}

/* ================= HOME ================= */

app.get('/', (req, res) => {
  res.redirect('/login');
});

/* ================= AUTH ================= */

app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));

app.post('/register', async (req, res) => {

  const { fullName, mobile, email, pin, gender, category } = req.body;

  const lastUser = await User.findOne({ studentID: /^SH-/ }).sort({ studentID: -1 });

  let nextID = 'SH-200';
  if (lastUser) {
    const lastNum = parseInt(lastUser.studentID.split('-')[1]);
    nextID = `SH-${lastNum < 200 ? 200 : lastNum + 1}`;
  }

  await new User({
    fullName,
    mobile,
    email,
    pin,
    gender,
    categories: [category],
    studentID: nextID
  }).save();

  res.redirect('/login');
});

app.post('/login', async (req, res) => {

  const user = await User.findOne({
    mobile: req.body.mobile,
    pin: req.body.pin,
    isActive: true
  });

  if (!user) return res.send("Invalid Login");

  req.session.userId = user._id;
  req.session.role = user.role;

  if (user.role === 'admin') {
    res.redirect('/admin');
  } else {
    res.redirect('/dashboard');
  }
});

/* ================= USER DASHBOARD ================= */

app.get('/dashboard', requireLogin, async (req, res) => {
  const user = await User.findById(req.session.userId);
  res.render('dashboard', { user });
});

/* ================= BOOK SEAT ================= */

app.get('/book', requireLogin, async (req, res) => {

  const { shift, from, to } = req.query;
  let bookedSeats = [];

  if (shift && from && to) {
    const bookings = await Booking.find({
      shift: shift,
      status: "Approved",
      startDate: { $lte: to },
      endDate: { $gte: from }
    });

    bookedSeats = bookings.map(b => b.seatNo);
  }

  res.render('book', { shift, from, to, bookedSeats });
});

app.post('/confirm-booking', requireLogin, async (req, res) => {

  const { seatNo, shift, from, to } = req.body;

  if (!seatNo) return res.send("Please select seat");

  const booking = await new Booking({
    userId: req.session.userId,
    seatNo,
    shift,
    startDate: from,
    endDate: to,
    status: "Pending"
  }).save();

  res.redirect(`/payment/${booking._id}`);
});

/* ================= PAYMENT ================= */

app.get('/payment/:id', requireLogin, async (req, res) => {

  const booking = await Booking.findById(req.params.id);
  res.render('payment', { booking });
});

app.post('/submit-utr/:id', requireLogin, async (req, res) => {

  await Booking.findByIdAndUpdate(req.params.id, {
    utr: req.body.utr,
    status: "Pending Approval"
  });

  res.render('success');
});

/* ================= ADMIN DASHBOARD ================= */

app.get('/admin', requireAdmin, async (req, res) => {

  const totalUsers = await User.countDocuments({ role: "student" });
  const totalBookings = await Booking.countDocuments();
  const pendingPayments = await Booking.countDocuments({ status: "Pending Approval" });

  res.render('admin-dashboard', {
    totalUsers,
    totalBookings,
    pendingPayments,
    totalRevenue: 0,
    morning: 0,
    evening: 0
  });
});

/* ================= MANAGE USERS ================= */

app.get('/admin-users', requireAdmin, async (req, res) => {

  const users = await User.find().sort({ createdAt: -1 });

  const bookings = await Booking.find({ status: "Approved" });

  const seatMap = {};
  bookings.forEach(b => {
    seatMap[b.userId] = b.seatNo;
  });

  res.render('admin-users', { users, seatMap });
});

app.post('/toggle-user/:id', requireAdmin, async (req, res) => {

  const user = await User.findById(req.params.id);

  await User.findByIdAndUpdate(req.params.id, {
    isActive: !user.isActive
  });

  res.redirect('/admin-users');
});

app.post('/edit-user/:id', requireAdmin, async (req, res) => {

  const { fullName, mobile, email } = req.body;

  await User.findByIdAndUpdate(req.params.id, {
    fullName,
    mobile,
    email
  });

  res.redirect('/admin-users');
});

/* ================= PAYMENT REQUESTS ================= */

app.get('/admin-payments', requireAdmin, async (req, res) => {

  const bookings = await Booking.find({ status: "Pending Approval" })
    .populate('userId')
    .sort({ _id: -1 });

  res.render('admin-payments', { bookings });
});

app.post('/approve-booking/:id', requireAdmin, async (req, res) => {

  await Booking.findByIdAndUpdate(req.params.id, {
    status: "Approved"
  });

  res.redirect('/admin-payments');
});

app.post('/reject-booking/:id', requireAdmin, async (req, res) => {

  await Booking.findByIdAndUpdate(req.params.id, {
    status: "Rejected"
  });

  res.redirect('/admin-payments');
});

/* ================= LOGOUT ================= */

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

/* ================= SERVER ================= */

app.listen(3000, () => {
  console.log("Server Running on http://localhost:3000");
});