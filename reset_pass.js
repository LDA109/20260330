const mongoose = require('mongoose');
const userSchema = require('./schemas/users');

async function reset() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/NNPTUD-C2');
        
        const john = await userSchema.findOne({ username: 'john' });
        const ducAnh = await userSchema.findOne({ username: 'Đức Anh' });
        
        if (john) {
            john.password = '123456';
            await john.save();
            console.log("Reset password for john");
        }
        
        if (ducAnh) {
            ducAnh.password = '123456';
            await ducAnh.save();
            console.log("Reset password for Đức Anh");
        }
        
        await mongoose.disconnect();
    } catch (error) {
        console.error("Error:", error);
    }
}
reset();
