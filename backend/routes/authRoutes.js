import express from 'express';
import {signupAdmin, login, verifyOtp, resendOtp, resetPassword, forgetPassword} from '../controllers/authController.js';


const authRouter = express.Router();
authRouter.post('/signup-admin', signupAdmin);
authRouter.post('/login', login);
authRouter.post('/verify-otp', verifyOtp);
authRouter.post('/resend-otp', resendOtp);
authRouter.post('/forget-password', forgetPassword);
authRouter.post('/reset-password', resetPassword);

export default authRouter;