const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/kets_tuition')
    .then(async () => {
        console.log('✅ Connected to MongoDB');
        
        const Student = mongoose.model('Student', new mongoose.Schema({
            student_id: String, 
            name: String,
            standard: String,
            medium: String
        }, {collection: 'students'}));
        
        const count = await Student.countDocuments();
        console.log('Total students in MongoDB:', count);
        
        if (count > 0) {
            const students = await Student.find();
            console.log('All students:', JSON.stringify(students, null, 2));
        }
        
        process.exit(0);
    })
    .catch(e => {
        console.log('❌ MongoDB Error:', e.message);
        process.exit(1);
    });

