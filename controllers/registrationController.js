import {registerUser} from '../services/authService.js';
import {verifyEmailOtp} from '../services/authService.js';
import logger from '../utils/logger.js';

const register = async (req, res, next) => {
  try {
    const {username, email, password} = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required',
      });
    };

    const newUser = await registerUser(req.body);
    logger.info('Registration Successful');

    return res.status(201).json({
      message: 'Registration Successful',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    next(error);
  };
};


const validateEmailOtp = async (req, res, next) => {
  try {
    const {email, otp} = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required',
      });
    }

    await verifyEmailOtp(email, otp);

    return res.status(200).json({
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

export {register, validateEmailOtp};

