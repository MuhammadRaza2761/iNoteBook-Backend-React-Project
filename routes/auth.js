const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetchuser = require('../middleware/fetchuser.js');



const JWT_SECRET = 'MUHAMMAD'; // For production, use process.env.JWT_SECRET

// Route 1: Create a user using POST "/api/auth/createUser" - No login required
router.post(
  '/createUser',
  [
    body('name', 'Enter a valid name!').isLength({ min: 3 }),
    body('email', 'Enter a valid email!').isEmail(),
    body('password', 'Password must be at least 5 characters').isLength({ min: 5 }),
  ],
  async (req, res) => {

     let success = false;

    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Validation Error:', errors.array());
      return res.status(400).json({success , errors: errors.array() });
    }

    try {
      // Check whether the user with this email exists already
      let existingUser = await User.findOne({ email: req.body.email });
      if (existingUser) {
        console.error('Email already exists:', req.body.email);
        return res.status(400).json({ success , error: 'Sorry, the user with this email already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const secPass = await bcrypt.hash(req.body.password, salt);

      // Create new user
      let user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: secPass,
      });
      // res.send(req.body);
      console.log('User created successfully:', user);

      // Generate JWT
      const data = { user: { id: user.id } };
      const authtoken = jwt.sign(data, JWT_SECRET);

     success = true;

      return res.status(201).json({success , authtoken });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });
  

// Route 2: Authenticate a user using POST "/api/auth/login" - No login required
router.post(
  '/login',
  [
    body('email', 'Enter a valid email!').isEmail(),
    body('password', 'Password cannot be blank').exists(),
  ],
  async (req, res) => {

    let success = false;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Validation Error:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      let user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const passwordCompare = await bcrypt.compare(password, user.password);
      if (!passwordCompare) {
        success = false;
        return res.status(400).json({success , error: 'Invalid credentials' });
      }

      const data = { user: { id: user.id } };
      const authtoken = jwt.sign(data, JWT_SECRET, { expiresIn: '1h' });

      success = true;
      return res.json({success , authtoken });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Route 3: Get logged-in user details using POST "/api/auth/getuser" - login required
router.post('/getuser', fetchuser, async (req, res) => {
  console.log('GETUSER HIT'); // Debug: route hit
  console.log('USER ID FROM TOKEN:', req.user?.id); // Debug: token decoded

  try {
    const userid = req.user.id; // Correct variable declaration
    const user = await User.findById(userid).select('-password');
    return res.json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
