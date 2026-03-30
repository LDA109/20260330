const mongoose = require('mongoose');

async function checkUsers() {
    try {
        await mongoose.connect('mongodb://localhost:27017/NNPTUD-C2');
        console.log("Connected to MongoDB");
        
        const User = mongoose.model('user', new mongoose.Schema({
            username: String,
            fullName: String
        }));
        
        const users = await User.find({});
        console.log("Found all users:", JSON.stringify(users.map(u => ({ username: u.username, id: u._id })), null, 2));
        
        await mongoose.disconnect();
    } catch (error) {
        console.error("Error:", error);
    }
}

checkUsers();
