const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

//Registering user
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        //Check if user already exists
        const existingUser = await User.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        //Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        //Save new users
        await User.createUser({ name, email, password: hashedPassword });

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});


// Login User
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
  
    try {
      const user = await User.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      // Compare passwords
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
  
      // Generate JWT
      const token = jwt.sign({ id: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
  
      res.status(200).json({ token, user: { name: user.name, email: user.email, settings: user.settings } });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  //Update user settings
  router.put('/settings', async (req, res) => {
    const { email, settings } = req.body;

    try {
        const updatedSettings = await User.updatedSettings(email, settings);
        res.status(200).json({ message: 'Settings updated successfully', settings: updatedSettings });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
  });

  module.exports = router;