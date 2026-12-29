import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import employee from '../models/Employee.js';
import jwt from 'jsonwebtoken';
import { sendOtpEmail} from '../config/brevo.js';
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
        const hashedPassword = await bcrypt.hash(password, 8);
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
// to login

export const login = async (req, res) => {
    try {
        const {email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        if (!user.isverified) {
            return res.status(400).json({ 
                message: 'Please verify your email before logging in',
                isverified: false,
                email: user.email
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        // to generate jwt token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ 
            message: 'Login successful',
            token,
            role: user.role,
            name: user.name,
            employeeId: employee ? employeeId : undefined
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
}

export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }
        const user = await User.findOne({email});
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }
        if (user.isverified) {
            return res.status(400).json({ message: 'User is already verified' });
        }
        if (user.verificationOtp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }
        if (new Date() > user.verificationOtpExpires) {
            return res.status(400).json({ message: 'OTP has expired' });
        }
        user.isverified = true;
        user.verificationOtp = null;
        user.verificationOtpExpires = null;
        await user.save();
        res.status(200).json({ message: 'Email verified successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
}

// to resend otp
export const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
         if (user.isverified) {
            return res.status(400).json({ message: 'User is already verified' });
        }
        // to generate  6 digit otp
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // OTP expires in 10 minutes

        user.verificationOtp = otp;
        user.verificationOtpExpires = otpExpires;
        await user.save();
        sendOtpEmail(email, otp, user.name).catch(err => console.error('Error sending OTP email:', err));
        res.status(200).json({ message: 'OTP resent successfully. Please check your email.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'resendOtp: Server error' });
    }
}

export const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // to generate  6 digit otp
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // OTP expires in 10 minutes
        user.resetPasswordOtp = otp;
        user.resetPasswordOtpExpires = otpExpires;
        await user.save();
        sendResetPasswordEmail(email, otp, user.name).catch(err => console.error('Error sending reset password email:', err));
        res.status(200).json({ message: 'Reset password OTP sent successfully. Please check your email.' });
    } catch (error) {
        console.error("Error in forgetPassword:", error);
        res.status(500).json({ message: 'forgetPassword: Server error' });
    }
}

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: 'Email, OTP and new password are required' });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.resetPasswordOtp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }
        if (new Date() > user.resetPasswordOtpExpires) {
            return res.status(400).json({ message: 'OTP has expired' });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordOtp = null;
        user.resetPasswordOtpExpires = null;
        await user.save();
        res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error("Error in resetPassword:", error);
        res.status(500).json({ message: 'resetPassword: Server error' });
    }
}