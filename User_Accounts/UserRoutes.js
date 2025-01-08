const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

//Register User
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        //Checking if user exist
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        //Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        //Save new user
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: 'User registered successfuly' });
    } catch (error){
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;