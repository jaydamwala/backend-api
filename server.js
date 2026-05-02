const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

// Configure CORS to allow all origins
const corsOptions = {
    origin: '*', // Allow all origins
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());

// Serve static files from the current folder
app.use(express.static(__dirname));
// Redirect root URL to HOME.HTML
app.get("/", (req, res) => {
    res.redirect("/HOME.HTML");
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kets_tuition";

mongoose.connect(MONGODB_URI)
    .then(() => console.log("✅ Connected to MongoDB successfully!"))
    .catch(err => console.error("❌ MongoDB connection error:", err.message));

// ==================== MONGOOSE SCHEMAS ====================

// Student 
const studentSchema = new mongoose.Schema({
    student_id: { type: String, required: true, unique: true },
    name: { type: String, default: "" },
    standard: { type: String, default: "" },
    medium: { type: String, default: "English" },
    attendance: { type: Number, default: 0 },
    performance: { type: Number, default: 0 },
    fees_paid: { type: Boolean, default: false },
    amount_due: { type: Number, default: 0 },
    due_date: { type: String, default: "" },
    marks: { type: Array, default: [] },
    schedule: { type: Array, default: [] },
    notices: { type: Array, default: [] },
    attendanceRecords: { type: Array, default: [] },
    createdAt: { type: Date, default: Date.now }
}, { collection: 'students' });

// Contact Schema
const contactSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now }
}, { collection: 'contacts' });

// Teacher Schema
const teacherSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    //subject: { type: String, required: true },
   // class: { type: String, required: true },
    phone: { type: String, default: "" },
    // whatsapp merged into phone
    isMain: { type: Boolean, default: false },
   // createdAt: { type: Date, default: Date.now }
}, { collection: 'teachers' });

// Inquiry Schema
const InquirySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, enum: ['pending','contacted','enrolled','closed'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
}, { collection: 'Inquiries' });

// Create MongoDB Models
const Student = mongoose.model("Student", studentSchema);
const Contact = mongoose.model("Contact", contactSchema);
const Teacher = mongoose.model("Teacher", teacherSchema);
const Inquiry = mongoose.model("Inquiry", InquirySchema);


console.log("Using MongoDB for data storage");
console.log("Server running on port 3000");

// ==================== STUDENTS API ROUTES ====================

// Get all students
app.get("/api/students", async (req, res) => {
    try {
        const students = await Student.find({});
        res.json(students);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add a student
app.post("/api/students", async (req, res) => {
    try {
        const newStudent = new Student({
            student_id: "S" + Date.now(),
            ...req.body,
            createdAt: new Date().toISOString()
        });
        const savedStudent = await newStudent.save();
        res.status(201).json(savedStudent);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Update a student
app.put("/api/students/:id", async (req, res) => {
    try {
        const updatedStudent = await Student.findOneAndUpdate(
            { student_id: req.params.id },
            { $set: req.body },
            { new: true }
        );
        if (updatedStudent) {
            res.json(updatedStudent);
        } else {
            res.status(404).json({ error: "Student not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete a student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const deletedStudent = await Student.findOneAndDelete({ student_id: req.params.id });
        if (deletedStudent) {
            res.json({ message: "Deleted" });
        } else {
            res.status(404).json({ error: "Student not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Legacy route for Student Portal search
app.get("/student/:id", async (req, res) => {
    try {
        const student = await Student.findOne({ student_id: req.params.id });
        res.json(student || {});
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add marks to a student
app.post("/api/students/:id/marks", async (req, res) => {
    try {
        const student = await Student.findOne({ student_id: req.params.id });
        if (!student) {
            return res.status(404).json({ error: "Student not found" });
        }
        
        const newMark = {
            _id: "M" + Date.now(),
            ...req.body
        };
        
        if (!student.marks) {
            student.marks = [];
        }
        student.marks.push(newMark);
        await student.save();
        
        res.status(201).json(newMark);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete marks from a student
app.delete("/api/students/:studentId/marks/:markId", async (req, res) => {
    try {
        const student = await Student.findOne({ student_id: req.params.studentId });
        if (!student) {
            return res.status(404).json({ error: "Student not found" });
        }
        
        student.marks = student.marks.filter(m => m._id !== req.params.markId);
        await student.save();
        
        res.json({ message: "Mark deleted" });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// ==================== CONTACTS API ROUTES ====================

// Get all contacts
app.get("/api/contacts", async (req, res) => {
    try {
        const contacts = await Contact.find({});
        res.json(contacts);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add a new contact
app.post("/api/contacts", async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;
        
        const newContact = new Contact({
            id: "C" + Date.now(),
            name,
            email,
            phone,
            subject,
            message,
            createdAt: new Date().toISOString()
        });
        
        const savedContact = await newContact.save();
        console.log("New contact added:", name);
        res.status(201).json(savedContact);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete a contact
app.delete("/api/contacts/:id", async (req, res) => {
    try {
        const deletedContact = await Contact.findOneAndDelete({ id: req.params.id });
        if (deletedContact) {
            res.json({ message: "Contact deleted" });
        } else {
            res.status(404).json({ error: "Contact not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Update a contact
app.put("/api/contacts/:id", async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;
        const updatedContact = await Contact.findOneAndUpdate(
            { id: req.params.id },
            { name, email, phone, subject, message },
            { new: true }
        );
        
        if (updatedContact) {
            res.json(updatedContact);
        } else {
            res.status(404).json({ error: "Contact not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// ==================== CLASSROOM UPDATE API ====================

app.post("/api/classroom/update", async (req, res) => {
    try {
        const { standard, medium, type, data } = req.body;
        
        // Find students by standard and medium
        const students = await Student.find({ 
            standard: standard,
            medium: medium
        });
        
        if (students.length === 0) {
            return res.json({ count: 0, message: "No students found" });
        }
        
        // Update each student's schedule, notices, etc.
        for (const student of students) {
            if (type === 'exam') {
                if (!student.schedule) student.schedule = [];
                student.schedule.push({ type: 'exam', ...data });
            } else if (type === 'notice') {
                if (!student.notices) student.notices = [];
                student.notices.push({ ...data, date: new Date().toISOString() });
            } else if (type === 'schedule') {
                if (!student.schedule) student.schedule = [];
                student.schedule.push({ type: 'class', ...data });
            } else if (type === 'clearSchedule') {
                student.schedule = [];
            }
            await student.save();
        }
        
        res.json({ count: students.length });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete classroom update (exam, notice, or schedule item)
app.delete("/api/classroom/delete", async (req, res) => {
    try {
        const { standard, medium, type, data } = req.body;
        
        // Find students by standard and medium
        const students = await Student.find({ 
            standard: standard,
            medium: medium
        });
        
        if (students.length === 0) {
            return res.json({ count: 0, message: "No students found" });
        }
        
        let deletedCount = 0;
        
        // Delete from each student's schedule or notices
        for (const student of students) {
            if (type === 'exam' || type === 'schedule') {
                // Remove from schedule - find matching item by subject/date/time
                if (student.schedule && student.schedule.length > 0) {
                    const initialLength = student.schedule.length;
                    student.schedule = student.schedule.filter(item => {
                        // Don't remove if it's a different type
                        if (type === 'exam' && item.type !== 'exam') return true;
                        if (type === 'schedule' && item.type === 'exam') return true;
                        
                        // Don't remove if subject doesn't match
                        if (data.subject && item.subject !== data.subject) return true;
                        
                        // Don't remove if date doesn't match
                        if (data.date && item.date !== data.date) return true;
                        
                        // Don't remove if time doesn't match
                        if (data.time && item.time !== data.time) return true;
                        
                        // This item matches, remove it
                        return false;
                    });
                    deletedCount += initialLength - student.schedule.length;
                }
            } else if (type === 'notice') {
                // Remove from notices - find matching item by title
                if (student.notices && student.notices.length > 0) {
                    const initialLength = student.notices.length;
                    student.notices = student.notices.filter(item => {
                        // Don't remove if title doesn't match
                        if (data.title && item.title !== data.title) return true;
                        
                        // This item matches, remove it
                        return false;
                    });
                    deletedCount += initialLength - student.notices.length;
                }
            } else if (type === 'clearSchedule') {
                const count = student.schedule ? student.schedule.length : 0;
                student.schedule = [];
                deletedCount += count;
            }
            await student.save();
        }
        
        res.json({ count: students.length, deleted: deletedCount });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// ==================== MIGRATION ENDPOINT ====================
// Import existing data from JSON files to MongoDB
app.post("/api/migrate", async (req, res) => {
    try {
        const fs = require("fs");
        const contactsFile = path.join(__dirname, 'contacts.json');
        const teachersFile = path.join(__dirname, 'teachers.json');
        
        let migratedContacts = 0;
        let migratedStudents = 0;
        let migratedTeachers = 0;
        
        // Migrate contacts
        if (fs.existsSync(contactsFile)) {
            const contactsData = JSON.parse(fs.readFileSync(contactsFile, 'utf8'));
            for (const contact of contactsData) {
                try {
                    const existingContact = await Contact.findOne({ id: contact.id });
                    if (!existingContact) {
                        const newContact = new Contact(contact);
                        await newContact.save();
                        migratedContacts++;
                    }
                } catch (e) {
                    console.log("Skipping duplicate contact:", contact.id);
                }
            }
        }
        
        // Migrate students
        const studentsFile = path.join(__dirname, 'students.json');
        if (fs.existsSync(studentsFile)) {
            const studentsData = JSON.parse(fs.readFileSync(studentsFile, 'utf8'));
            for (const student of studentsData) {
                try {
                    const existingStudent = await Student.findOne({ student_id: student.student_id });
                    if (!existingStudent) {
                        const newStudent = new Student(student);
                        await newStudent.save();
                        migratedStudents++;
                    }
                } catch (e) {
                    console.log("Skipping duplicate student:", student.student_id);
                }
            }
        }

        // Migrate teachers
        if (fs.existsSync(teachersFile)) {
            const teachersData = JSON.parse(fs.readFileSync(teachersFile, 'utf8'));
            for (const teacher of teachersData) {
                try {
                    const existingTeacher = await Teacher.findOne({ id: teacher.id });
                    if (!existingTeacher) {
                        const newTeacher = new Teacher(teacher);
                        await newTeacher.save();
                        migratedTeachers++;
                    }
                } catch (e) {
                    console.log("Skipping duplicate teacher:", teacher.id);
                }
            }
        }
        
        res.json({ 
            success: true, 
            message: `Migration complete! ${migratedContacts} contacts, ${migratedStudents} students, and ${migratedTeachers} teachers migrated to MongoDB.`
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});


// ==================== ATTENDANCE API ROUTES ====================

// Get attendance summary for all students
app.get("/api/students/attendance-summary", async (req, res) => {
    try {
        const students = await Student.find({});
        const summary = students.map(student => {
            const records = student.attendanceRecords || [];
            const totalDays = records.length;
            const presentDays = records.filter(r => r.status === 'present').length;
            const attendancePercent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
            
            return {
                student_id: student.student_id,
                name: student.name,
                standard: student.standard,
                medium: student.medium,
                attendancePercent,
                totalDays,
                presentDays,
                absentDays: records.filter(r => r.status === 'absent').length,
                records: records.slice(-10) // Last 10 records
            };
        });
        res.json(summary);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get student's attendance records
app.get("/api/students/:id/attendance", async (req, res) => {
    try {
        const student = await Student.findOne({ student_id: req.params.id });
        if (!student) return res.status(404).json({ error: "Student not found" });
        res.json(student.attendanceRecords || []);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add/update attendance record for student
app.post("/api/students/:id/attendance", async (req, res) => {
    try {
        const { date, status } = req.body;
        if (!date || !['present', 'absent', 'holiday'].includes(status)) {
            return res.status(400).json({ error: "Invalid date or status" });
        }
        
        const student = await Student.findOne({ student_id: req.params.id });
        if (!student) return res.status(404).json({ error: "Student not found" });
        
        if (!student.attendanceRecords) student.attendanceRecords = [];
        
        // Update or add record
        const existingIndex = student.attendanceRecords.findIndex(r => r.date === date);
        if (existingIndex >= 0) {
            student.attendanceRecords[existingIndex].status = status;
        } else {
            student.attendanceRecords.push({ date, status });
        }
        
        // Recalculate attendance %
        const totalDays = student.attendanceRecords.length;
        const presentDays = student.attendanceRecords.filter(r => r.status === 'present').length;
        student.attendance = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
        
        await student.save();
        res.json({ message: "Attendance updated", attendance: student.attendance });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Bulk update attendance for class
app.put("/api/students/bulk-attendance", async (req, res) => {
    try {
        const { standard, medium, date, attendanceData } = req.body; // attendanceData: {student_id: status}
        
        const students = await Student.find({ standard, medium });
        let updatedCount = 0;
        
        for (const student of students) {
            const studentId = student.student_id;
            const status = attendanceData[studentId];
            if (status && ['present', 'absent', 'holiday'].includes(status)) {
                if (!student.attendanceRecords) student.attendanceRecords = [];
                
                const existingIndex = student.attendanceRecords.findIndex(r => r.date === date);
                if (existingIndex >= 0) {
                    student.attendanceRecords[existingIndex].status = status;
                } else {
                    student.attendanceRecords.push({ date, status });
                }
                
                // Recalculate
                const totalDays = student.attendanceRecords.length;
                const presentDays = student.attendanceRecords.filter(r => r.status === 'present').length;
                student.attendance = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
                
                await student.save();
                updatedCount++;
            }
        }
        
        res.json({ updated: updatedCount, message: "Bulk attendance updated" });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});




// Start server
// ==================== TEACHERS API ROUTES ====================

// Get all teachers (MongoDB only)
app.get("/api/teachers", async (req, res) => {
    try {
        const teachers = await Teacher.find({});
        res.json(teachers);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});


// Add a teacher
app.post("/api/teachers", async (req, res) => {
    try {
        console.log('POST /api/teachers - incoming data:', req.body);
        
        let teacherData = { ...req.body };
        
        // Auto-generate unique sequential id if missing or invalid
        if (!teacherData.id || isNaN(teacherData.id) || teacherData.id <= 0) {
            const maxIdDoc = await Teacher.findOne().sort({ id: -1 });
            teacherData.id = maxIdDoc ? maxIdDoc.id + 1 : 1;
            console.log('Auto-generated teacher id:', teacherData.id);
        }
        
        const newTeacher = new Teacher({
            ...teacherData,
            createdAt: new Date().toISOString()
        });
        const savedTeacher = await newTeacher.save();
        console.log('✅ Teacher saved:', savedTeacher.id, savedTeacher.name);
        res.status(201).json(savedTeacher);
    } catch (e) {
        console.error('❌ Teacher save error:', e.message);
        res.status(400).json({ error: e.message });
    }
});

// Update a teacher
app.put("/api/teachers/:id", async (req, res) => {
    try {
        const teacherId = parseInt(req.params.id);
        const updatedTeacher = await Teacher.findOneAndUpdate(
            { id: teacherId },
            { $set: req.body },
            { new: true }
        );
        if (updatedTeacher) {
            res.json(updatedTeacher);
        } else {
            res.status(404).json({ error: "Teacher not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete a teacher
app.delete("/api/teachers/:id", async (req, res) => {
    try {
        const teacherId = parseInt(req.params.id);
        const deletedTeacher = await Teacher.findOneAndDelete({ id: teacherId });
        if (deletedTeacher) {
            res.json({ message: "Teacher deleted" });
        } else {
            res.status(404).json({ error: "Teacher not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Clear all teachers endpoint
app.delete("/api/teachers/clear", async (req, res) => {
    try {
        const result = await Teacher.deleteMany({});
        res.json({ message: `Cleared ${result.deletedCount} teachers`, deletedCount: result.deletedCount });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ==================== INQUIRIES API ROUTES ====================

// ==================== SYSTEM STATUS API ====================
app.get("/api/status", async (req, res) => {
  try {
    // Server info
    const uptime = Math.floor(process.uptime());
    const memory = process.memoryUsage();
    
    // DB connection status
    const dbConnected = mongoose.connection.readyState === 1;
    
    // Collection counts (with timeout protection)
    const counts = {};
    const collections = { Student, Contact, Teacher, Inquiry };
    for (const [name, model] of Object.entries(collections)) {
      try {
        counts[name.toLowerCase()] = await model.countDocuments();
      } catch {
        counts[name.toLowerCase()] = 'error';
      }
    }
    
    res.json({
      timestamp: new Date().toISOString(),
      server: {
        uptime: uptime,
        uptimeFormatted: `${Math.floor(uptime/86400)}d ${Math.floor((uptime%86400)/3600)}h ${Math.floor((uptime%3600)/60)}m`,
        memory: {
          heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
          heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
          rss: Math.round(memory.rss / 1024 / 1024)
        }
      },
      db: { connected: dbConnected },
      collections: counts,
      apis: {
        students: '/api/students',
        teachers: '/api/teachers', 
        contacts: '/api/contacts',
        inquiries: '/api/Inquiries'
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Status check failed', details: error.message });
  }
});
// Add a new inquiry (Teacher Contact Form) - WITH DEBUG LOGGING
app.post("/api/Inquiries", async (req, res) => {
    console.log('📥 /api/Inquiries POST received');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    try {
        const { name, phone, standard, message, subject, email } = req.body;
        
        if (!name || !phone || !message) {
            console.log('❌ Missing required fields');
            return res.status(400).json({ error: 'Missing required fields: name, phone, message' });
        }
        
        const newId = "I" + Date.now();
        console.log('Generating ID:', newId);
        
        const newInquiry = new Inquiry({
            id: newId,
            name: name.trim(),
            phone: phone.trim(),
            standard: standard || "",
            message: message.trim(),
            subject: subject || "General Inquiry",
            email: email || "",
            createdAt: new Date().toISOString()
        });
        
        console.log('Saving inquiry:', JSON.stringify(newInquiry.toObject(), null, 2));
        const savedInquiry = await newInquiry.save();
        console.log('✅ New inquiry saved:', savedInquiry.id, savedInquiry.name);
        res.status(201).json(savedInquiry);
    } catch (e) {
        console.error('💥 Inquiry save ERROR:', e.message);
        console.error('Full error:', e);
        res.status(500).json({ error: e.message });
    }
});

// Get all inquiries (for admin panel)
app.get("/api/Inquiries", async (req, res) => {
    try {
        const inquiries = await Inquiry.find({}).sort({ createdAt: -1 });
        res.json(inquiries);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Update inquiry
app.put("/api/Inquiries/:id", async (req, res) => {
    try {
        const updatedInquiry = await Inquiry.findOneAndUpdate(
            { id: req.params.id },
            { $set: req.body },
            { new: true }
        );
        if (updatedInquiry) {
            res.json(updatedInquiry);
        } else {
            res.status(404).json({ error: "Inquiry not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// Delete inquiry
app.delete("/api/Inquiries/:id", async (req, res) => {
    try {
        const deletedInquiry = await Inquiry.findOneAndDelete({ id: req.params.id });
        if (deletedInquiry) {
            res.json({ message: "Inquiry deleted" });
        } else {
            res.status(404).json({ error: "Inquiry not found" });
        }
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});