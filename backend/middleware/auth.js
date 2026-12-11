

import User from '../models/userModel.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mysecret123456';

export default async function authMiddeware(req, res, next) {
    const authHeader = req.headers.authorization;

    // Debug authentication
    console.log("Authorization Header Present:", Boolean(authHeader));
    console.log("Bearer Format Valid:", Boolean(authHeader?.startsWith("Bearer ")));

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Not authorized or token missing"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const payload = jwt.verify(token, JWT_SECRET);

        console.log("JWT Payload ID Present:", Boolean(payload.id));

        const user = await User.findById(payload.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = user;
        next();

    } catch (err) {
        console.error("JWT verification failed:", err.message);

        return res.status(401).json({
            success: false,
            message: "Token invalid or expired"
        });
    }
}
