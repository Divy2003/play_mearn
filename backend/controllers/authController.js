const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendWelcomeEmail } = require('../utils/emailService');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { email, mobile, password } = req.body;

        if (!email && !mobile) {
            return res.status(400).json({ message: 'Email or mobile is required' });
        }

        // Check if user already exists with email or mobile
        const existingEmail = email ? await User.findOne({ email }) : null;
        const existingMobile = mobile ? await User.findOne({ mobile }) : null;
        
        if (existingEmail && existingMobile) {
            return res.status(400).json({ 
                message: 'Both email and mobile number are already registered' 
            });
        } else if (existingEmail) {
            return res.status(400).json({ 
                message: 'Email is already registered' 
            });
        } else if (existingMobile) {
            return res.status(400).json({ 
                message: 'Mobile number is already registered' 
            });
        }

        // Create new user
        const user = new User({
            email,
            mobile,
            password: await bcrypt.hash(password, 10)
        });

        await user.save();

        // Send welcome email if email is provided
        if (email) {
            try {
                await sendWelcomeEmail(email, email.split('@')[0]); // Using email prefix as username
            } catch (error) {
                console.error('Failed to send welcome email:', error);
                // Don't fail the registration if email sending fails
            }
        }

        // Create token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.status(201).json({
            _id: user._id,
            email: user.email,
            mobile: user.mobile,
            token
        });

    } catch (error) {
        console.error(error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: Object.values(error.errors).map(err => err.message).join(', ')
            });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, mobile, password } = req.body;

        if (!email && !mobile) {
            return res.status(400).json({ message: 'Email or mobile is required' });
        }

        // Find user by exact email or mobile
        let user;
        if (email) {
            user = await User.findOne({ email: email });
            if (user && user.email.toLowerCase() !== email.toLowerCase()) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
        } else if (mobile) {
            user = await User.findOne({ mobile: mobile });
        }

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Create token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.json({
            _id: user._id,
            email: user.email,
            mobile: user.mobile,
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
