import User from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mysecret123456';
const TOKEN_EXPIRES = '24h';

// Email validation
const isValidEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

// Create JWT Token
const createToken = (userId) => {
    return jwt.sign(
        { id: userId },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRES }
    );
};

// REGISTER USER
export async function registeruser(req, res) {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required.'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email.'
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 8 characters.'
        });
    }

    try {
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = createToken(user._id);

        return res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        console.error('REGISTER ERROR:', err);

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}
/// LOGIN USER
export async function loginUser(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required.'
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        console.log("User found:", !!user);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const match = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password matched:", match);

        if (!match) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const token = createToken(user._id);

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        console.error('LOGIN ERROR:', err);

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}
// GET CURRENT USER
export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(req.user.id).select('name email');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.json({
            success: true,
            user
        });

    } catch (err) {
        console.error('GET USER ERROR:', err);

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// UPDATE PROFILE
export async function updateprofile(req, res) {
    const { name, email } = req.body;

    if (!name || !email || !isValidEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'A valid name and email are required.'
        });
    }

    try {
        const existingUser = await User.findOne({
            email,
            _id: { $ne: req.user.id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already in use.'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, email },
            { new: true, runValidators: true }
        ).select('name email');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.json({
            success: true,
            user
        });

    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// UPDATE PASSWORD
export async function updatepassword(req, res) {
    const { currentpassword, newpassword } = req.body;

    if (!currentpassword || !newpassword || newpassword.length < 8) {
        return res.status(400).json({
            success: false,
            message: 'Password invalid or too short.'
        });
    }

    try {
        const user = await User.findById(req.user.id).select('password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const match = await bcrypt.compare(
            currentpassword,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        user.password = await bcrypt.hash(newpassword, 10);

        await user.save();

        return res.json({
            success: true,
            message: 'Password changed successfully.'
        });

    } catch (err) {
        console.error('UPDATE PASSWORD ERROR:', err);

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}