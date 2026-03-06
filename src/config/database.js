require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MANGO_URL,);
        console.log('MongoDB connected');
    } catch (err) {
        console.error(err.message);
    }};
module.exports = connectDB;