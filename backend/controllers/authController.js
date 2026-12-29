import User from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import Employee from '../models/employee.js';

// to signup an admin user
export const signupAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // to hash pasword
        const hashedPassword = await bcrypt.hash(password, 10);
        // to generate  6 digit otp
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // OTP expires in 10 minutes

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'admin',
            isverified: false,
            verificationOtp: otp,
            verificationOtpExpires: otpExpires
        });
        sendOtpEmail(email, otp, name).catch(err => console.error('Error sending OTP email:', err));
        res.status(201).json({
            message: 'Admin user created successfully. Please check your email for the verification OTP.',
            email: user.email,
        })


    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};