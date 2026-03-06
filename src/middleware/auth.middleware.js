const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cookies = require('cookie-parser');
const Blacklist = require('../model/blacklist.model');
const client = require('../config/cache');
const authMiddleware = async (req, res, next) => {
    const token = req.cookies.token;
    const blacklistedToken = await client.get(token);
    if (blacklistedToken) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }catch (err) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
};

module.exports = {
  authMiddleware
};