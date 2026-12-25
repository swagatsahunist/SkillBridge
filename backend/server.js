const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);
app.use(express.json());



const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    department: {
      type: String,
      trim: true,
      default: 'General',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Bio cannot exceed 400 characters'],
    },
    skillsToTeach: {
      type: [String],
      default: [],
    },
    skillsToLearn: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Sender student ID is required'],
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Receiver student ID is required'],
    },
    skillOffered: {
      type: String,
      required: [true, 'Skill offered is required'],
      trim: true,
    },
    skillRequested: {
      type: String,
      required: [true, 'Skill requested is required'],
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Accepted', 'Rejected', 'Completed'],
        message: 'Status must be Pending, Accepted, Rejected, or Completed',
      },
      default: 'Pending',
    },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
const ExchangeRequest = mongoose.model('ExchangeRequest', exchangeRequestSchema);




const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

function normalizeSkills(skills) {
  if (!Array.isArray(skills)) return [];
  const seen = new Set();
  const result = [];

  for (const raw of skills) {
    if (typeof raw !== 'string') continue;
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(cleaned);
    }
  }
  return result;
}

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error(`Invalid ${label} format`);
    err.statusCode = 400;
    throw err;
  }
}

const VALID_STATUS_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['Completed'],
  Rejected: [],
  Completed: [],
};



app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'ok' : 'degraded',
    database: isConnected ? 'connected' : 'disconnected',
  });
});



// GET /api/students - Get all students (with optional search/department/skill filters)
app.get(
  '/api/students',
  asyncHandler(async (req, res) => {
    const { search, department, skill } = req.query;
    const query = {};

    if (department && department !== 'All') {
      query.department = { $regex: new RegExp(`^${department.trim()}$`, 'i') };
    }

    if (skill && skill !== 'All') {
      query.skillsToTeach = { $regex: new RegExp(`^${skill.trim()}$`, 'i') };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { department: regex },
        { skillsToTeach: regex },
        { skillsToLearn: regex },
      ];
    }

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json(students);
  })
);

// GET /api/students/:id - Get a single student by ID
app.get(
  '/api/students/:id',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.id, 'student ID');
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  })
);

// POST /api/students - Create a new student profile
app.post(
  '/api/students',
  asyncHandler(async (req, res) => {
    const { name, email, department, bio, skillsToTeach, skillsToLearn } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Student name is required' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    const student = await Student.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      department: department ? department.trim() : 'General',
      bio: bio ? bio.trim() : '',
      skillsToTeach: normalizeSkills(skillsToTeach),
      skillsToLearn: normalizeSkills(skillsToLearn),
    });

    res.status(201).json(student);
  })
);

// PUT /api/students/:id - Update an existing student profile
app.put(
  '/api/students/:id',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.id, 'student ID');
    const { name, email, department, bio, skillsToTeach, skillsToLearn } = req.body;

    const existing = await Student.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ message: 'Student name cannot be empty' });
    }
    if (email !== undefined && !email.trim()) {
      return res.status(400).json({ message: 'Email address cannot be empty' });
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (department !== undefined) updates.department = department.trim() || 'General';
    if (bio !== undefined) updates.bio = bio.trim();
    if (skillsToTeach !== undefined) updates.skillsToTeach = normalizeSkills(skillsToTeach);
    if (skillsToLearn !== undefined) updates.skillsToLearn = normalizeSkills(skillsToLearn);

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json(updatedStudent);
  })
);

// DELETE /api/students/:id - Delete a student and their exchange requests
app.delete(
  '/api/students/:id',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.id, 'student ID');
    const deleted = await Student.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Remove related exchange requests to avoid dangling references
    await ExchangeRequest.deleteMany({
      $or: [{ sender: req.params.id }, { receiver: req.params.id }],
    });

    res.json({ message: 'Student deleted successfully', id: req.params.id });
  })
);

//exchange request routes

const POPULATE_STUDENT_FIELDS = 'name email department skillsToTeach skillsToLearn';

// GET /api/requests - Get all exchange requests
app.get(
  '/api/requests',
  asyncHandler(async (req, res) => {
    const requests = await ExchangeRequest.find()
      .populate('sender', POPULATE_STUDENT_FIELDS)
      .populate('receiver', POPULATE_STUDENT_FIELDS)
      .sort({ createdAt: -1 });

    res.json(requests);
  })
);

// GET /api/requests/sent/:studentId - Get requests sent by a student
app.get(
  '/api/requests/sent/:studentId',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.studentId, 'student ID');
    const requests = await ExchangeRequest.find({ sender: req.params.studentId })
      .populate('sender', POPULATE_STUDENT_FIELDS)
      .populate('receiver', POPULATE_STUDENT_FIELDS)
      .sort({ createdAt: -1 });

    res.json(requests);
  })
);

// GET /api/requests/received/:studentId - Get requests received by a student
app.get(
  '/api/requests/received/:studentId',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.studentId, 'student ID');
    const requests = await ExchangeRequest.find({ receiver: req.params.studentId })
      .populate('sender', POPULATE_STUDENT_FIELDS)
      .populate('receiver', POPULATE_STUDENT_FIELDS)
      .sort({ createdAt: -1 });

    res.json(requests);
  })
);

// POST /api/requests - Send a new skill exchange request
app.post(
  '/api/requests',
  asyncHandler(async (req, res) => {
    const { sender, receiver, skillOffered, skillRequested, message } = req.body;

    if (!sender || !receiver) {
      return res.status(400).json({ message: 'Both sender and receiver are required' });
    }
    validateObjectId(sender, 'sender ID');
    validateObjectId(receiver, 'receiver ID');

    if (sender === receiver) {
      return res.status(400).json({ message: 'You cannot send an exchange request to yourself' });
    }

    if (!skillOffered || !skillOffered.trim()) {
      return res.status(400).json({ message: 'Skill offered is required' });
    }
    if (!skillRequested || !skillRequested.trim()) {
      return res.status(400).json({ message: 'Skill requested is required' });
    }

    const [senderStudent, receiverStudent] = await Promise.all([
      Student.findById(sender),
      Student.findById(receiver),
    ]);

    if (!senderStudent) {
      return res.status(404).json({ message: 'Sender student not found' });
    }
    if (!receiverStudent) {
      return res.status(404).json({ message: 'Receiver student not found' });
    }

    // Prevent duplicate pending requests for the same skill pair
    const duplicate = await ExchangeRequest.findOne({
      sender,
      receiver,
      status: 'Pending',
      skillOffered: { $regex: new RegExp(`^${skillOffered.trim()}$`, 'i') },
      skillRequested: { $regex: new RegExp(`^${skillRequested.trim()}$`, 'i') },
    });

    if (duplicate) {
      return res.status(409).json({
        message: 'A pending exchange request for these skills already exists with this student',
      });
    }

    const created = await ExchangeRequest.create({
      sender,
      receiver,
      skillOffered: skillOffered.trim(),
      skillRequested: skillRequested.trim(),
      message: message ? message.trim() : '',
      status: 'Pending',
    });

    const populated = await ExchangeRequest.findById(created._id)
      .populate('sender', POPULATE_STUDENT_FIELDS)
      .populate('receiver', POPULATE_STUDENT_FIELDS);

    res.status(201).json(populated);
  })
);

// PATCH /api/requests/:id/status - Update request status (Accept, Reject, Complete)
app.patch(
  '/api/requests/:id/status',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.id, 'request ID');
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'New status is required' });
    }

    const existing = await ExchangeRequest.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    const allowedNext = VALID_STATUS_TRANSITIONS[existing.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        message: `Cannot change request status from "${existing.status}" to "${status}"`,
      });
    }

    existing.status = status;
    await existing.save();

    const populated = await ExchangeRequest.findById(existing._id)
      .populate('sender', POPULATE_STUDENT_FIELDS)
      .populate('receiver', POPULATE_STUDENT_FIELDS);

    res.json(populated);
  })
);

// DELETE /api/requests/:id - Delete an exchange request
app.delete(
  '/api/requests/:id',
  asyncHandler(async (req, res) => {
    validateObjectId(req.params.id, 'request ID');
    const deleted = await ExchangeRequest.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    res.json({ message: 'Exchange request deleted successfully', id: req.params.id });
  })
);

//dashboard routes

// GET /api/dashboard/stats - Aggregate live statistics from MongoDB
app.get(
  '/api/dashboard/stats',
  asyncHandler(async (req, res) => {
    const [students, totalExchangeRequests, completedExchanges] = await Promise.all([
      Student.find().sort({ createdAt: -1 }),
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: 'Completed' }),
    ]);

    // Count unique teaching skills and build popularity map
    const skillMap = new Map();
    for (const student of students) {
      for (const rawSkill of student.skillsToTeach || []) {
        const cleaned = rawSkill.trim();
        if (!cleaned) continue;
        const key = cleaned.toLowerCase();
        if (!skillMap.has(key)) {
          skillMap.set(key, { skill: cleaned, count: 0 });
        }
        skillMap.get(key).count += 1;
      }
    }

    const popularSkills = Array.from(skillMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    res.json({
      totalStudents: students.length,
      totalAvailableSkills: skillMap.size,
      totalExchangeRequests,
      completedExchanges,
      recentStudents: students.slice(0, 5),
      popularSkills,
    });
  })
);

// error handling part

app.use('/api/*', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error('API Error:', err.message);

  // Mongoose duplicate key error (e.g. duplicate email)
  if (err.code === 11000) {
    return res.status(409).json({
      message: 'A student with this email address already exists',
    });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Mongoose bad ObjectId cast
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format provided' });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  });
});


async function startServer() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error('ERROR: MONGO_URI is not configured in backend/.env');
    console.error('Please copy backend/.env.example to backend/.env and add your MongoDB Atlas URI.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas successfully');

    app.listen(PORT, () => {
      console.log(`SkillBridge backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB Atlas:', error.message);
    process.exit(1);
  }
}

startServer();
