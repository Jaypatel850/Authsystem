require('dotenv').config();
const app = require('./Server/app');
const connectDB = require('./config/database');
app.listen(3000, () => {
    console.log('Server is running on port 3000');
    connectDB();
});