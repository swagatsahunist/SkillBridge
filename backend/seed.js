const mongoose = require('mongoose');
require('dotenv').config();

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    department: { type: String, trim: true, default: 'General' },
    bio: { type: String, trim: true, default: '' },
    skillsToTeach: { type: [String], default: [] },
    skillsToLearn: { type: [String], default: [] },
  },
  { timestamps: true }
);

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    skillOffered: { type: String, required: true, trim: true },
    skillRequested: { type: String, required: true, trim: true },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Completed'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
const ExchangeRequest = mongoose.model('ExchangeRequest', exchangeRequestSchema);

const seedStudents = [
  {
    name: 'Rahul Sharma',
    email: 'rahul.sharma@skillbridge.edu',
    department: 'Computer Science',
    bio: 'Final-year CSE student passionate about backend systems, databases, and learning visual design.',
    skillsToTeach: ['Python', 'SQL', 'Data Structures'],
    skillsToLearn: ['Graphic Design', 'Photoshop'],
  },
  {
    name: 'Priya Das',
    email: 'priya.das@skillbridge.edu',
    department: 'Design & Media',
    bio: 'Visual designer who loves branding and digital illustration, currently exploring programming.',
    skillsToTeach: ['Graphic Design', 'Photoshop', 'Illustrator'],
    skillsToLearn: ['Python', 'Web Development'],
  },
  {
    name: 'Aman Verma',
    email: 'aman.verma@skillbridge.edu',
    department: 'Information Technology',
    bio: 'Full-stack enthusiast building web apps with Java and JavaScript, aiming to sharpen UI/UX skills.',
    skillsToTeach: ['Java', 'Web Development', 'JavaScript'],
    skillsToLearn: ['UI/UX Design', 'Figma'],
  },
  {
    name: 'Sneha Patnaik',
    email: 'sneha.patnaik@skillbridge.edu',
    department: 'Product Design',
    bio: 'UX researcher and Figma designer looking to understand frontend JavaScript and React.',
    skillsToTeach: ['UI/UX Design', 'Figma', 'Prototyping'],
    skillsToLearn: ['JavaScript', 'React'],
  },
  {
    name: 'Rohan Kumar',
    email: 'rohan.kumar@skillbridge.edu',
    department: 'Data Analytics',
    bio: 'Business analytics student skilled in spreadsheets and BI dashboards, eager to learn SQL and Python.',
    skillsToTeach: ['Excel', 'Power BI', 'Tableau'],
    skillsToLearn: ['SQL', 'Python'],
  },
  {
    name: 'Ananya Roy',
    email: 'ananya.roy@skillbridge.edu',
    department: 'Computer Science',
    bio: 'Frontend developer building modern React interfaces, interested in data visualization tools.',
    skillsToTeach: ['React', 'Node.js', 'Tailwind CSS'],
    skillsToLearn: ['Power BI', 'Data Structures'],
  },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error('ERROR: MONGO_URI is not configured in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas for seeding...');

    let insertedCount = 0;
    let skippedCount = 0;

    for (const studentData of seedStudents) {
      const existing = await Student.findOne({ email: studentData.email.toLowerCase() });
      if (existing) {
        skippedCount += 1;
      } else {
        await Student.create(studentData);
        insertedCount += 1;
      }
    }

    console.log(`Students seed complete: ${insertedCount} inserted, ${skippedCount} already existed.`);

    const existingRequests = await ExchangeRequest.countDocuments();
    if (existingRequests === 0) {
      const rahul = await Student.findOne({ email: 'rahul.sharma@skillbridge.edu' });
      const priya = await Student.findOne({ email: 'priya.das@skillbridge.edu' });
      const aman = await Student.findOne({ email: 'aman.verma@skillbridge.edu' });
      const sneha = await Student.findOne({ email: 'sneha.patnaik@skillbridge.edu' });
      const rohan = await Student.findOne({ email: 'rohan.kumar@skillbridge.edu' });

      if (rahul && priya && aman && sneha && rohan) {
        await ExchangeRequest.insertMany([
          {
            sender: rahul._id,
            receiver: priya._id,
            skillOffered: 'Python',
            skillRequested: 'Graphic Design',
            message: 'Hi Priya! I can help you learn Python basics in exchange for Graphic Design fundamentals.',
            status: 'Accepted',
          },
          {
            sender: rohan._id,
            receiver: rahul._id,
            skillOffered: 'Power BI',
            skillRequested: 'SQL',
            message: 'Hey Rahul, would love to trade a Power BI session for SQL query practice!',
            status: 'Pending',
          },
          {
            sender: aman._id,
            receiver: sneha._id,
            skillOffered: 'JavaScript',
            skillRequested: 'Figma',
            message: 'Completed two great sessions covering JS DOM basics and Figma auto-layout.',
            status: 'Completed',
          },
        ]);
        console.log('Seeded 3 sample exchange requests.');
      }
    } else {
      console.log(`Exchange requests already exist (${existingRequests} found). Skipping request seed.`);
    }

    await mongoose.disconnect();
    console.log('Seeding finished and database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
