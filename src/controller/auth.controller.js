require('dotenv').config();
const mongoose = require('mongoose');
const Schema = require("../models/auth.model");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookies = require('cookie-parser');
const blacklistModel = require('../models/blacklist.model');
const redisClient = require('../config/cache');
const register = async (req, res) => { 
    try {
        const { username, email, password } = req.body;
        const existingUser = await Schema.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new Schema({
            username: username,
            email: email,
            password: hashedPassword
        });
        await Schema.create(newUser);
        const token = jwt.sign({ userId: newUser._id},process.env.JWT_SECRET, { expiresIn: '3d' });
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.status(201).json({ message: 'User registered successfully', token });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
const login = async (req, res) => {
    try{
        const { email, password } = req.body;
        const user = await Schema.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.status(200).json({ message: 'Login successful', token });
    }catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const getMe = async (req, res) => {
    try {
        const user = await Schema.findById(req.user.userId).select('-password');
        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
const logout = async (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(400).json({ message: 'No token provided' });
    }
    res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    await blacklistModel.create({ token });
    await redisClient.set(token, 'blacklisted', Date.now.toString()); 
    res.status(200).json({ message: 'Logout successful' });
};
module.exports = {
    register,
    login,
    getMe,
    logout
};