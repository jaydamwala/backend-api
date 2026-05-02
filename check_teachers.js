const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/kets_tuition')
    .then(async () => {
        console.log('✅ Connected to MongoDB');
        
        const Teacher = mongoose.model('Teacher', new mongoose.Schema({
            id: Number,
            name: String,
            subject: String,
            class: String,
    phone: String,
            isMain: Boolean
        }, {collection: 'teachers'}));
        
        const count = await Teacher.countDocuments();
        console.log('Total teachers in MongoDB:', count);
        
        if (count > 0) {
            const teachers = await Teacher.find({});
            console.log('All teachers:', JSON.stringify(teachers, null, 2));
        } else {
            console.log('✅ No teachers found (empty as expected)');
        }
        
        process.exit(0);
    })
    .catch(e => {
        console.log('❌ MongoDB Error:', e.message);
        process.exit(1);
    });

