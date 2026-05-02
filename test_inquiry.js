const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/kets_tuition')
    .then(async () => {
        console.log('✅ Connected to MongoDB');
        
        const Inquiry = mongoose.model('Inquiry', new mongoose.Schema({
            id: String,
            name: String,
            phone: String,
            standard: String,
            message: String,
            subject: String,
            email: String
        }, {collection: 'Inquiries'}));
        
        const count = await Inquiry.countDocuments();
        console.log('Total inquiries in MongoDB:', count);
        
        if (count > 0) {
            const inquiries = await Inquiry.find().sort({createdAt: -1}).limit(5);
            console.log('Recent inquiries:', JSON.stringify(inquiries, null, 2));
        } else {
            console.log('✅ No inquiries found (empty)');
        }
        
        process.exit(0);
    })
    .catch(e => {
        console.log('❌ MongoDB Error:', e.message);
        process.exit(1);
    });

