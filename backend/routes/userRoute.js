import express from 'express';

import {
    getCurrentUser,
    loginUser,
    registeruser,
    updatepassword,
    updateprofile
} from '../controllers/usercontroller.js';

import authMiddeware from '../middleware/auth.js';

const userRouter = express.Router();

// Register User
userRouter.post('/register', registeruser);

// Login User
userRouter.post('/login', loginUser);

// Get Current User
userRouter.get('/me', authMiddeware, getCurrentUser);

// Update Profile
userRouter.put('/profile', authMiddeware, updateprofile);

// Update Password
userRouter.put('/password', authMiddeware, updatepassword);

export default userRouter;