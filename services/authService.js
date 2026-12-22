import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {User} from '../models/index.js';
import AppError from '../utils/appError.js';
import config from '../config/index.js';
import {randomInt} from 'crypto';
import {
  registerSchema,
  loginSchema,
} from '../validations/authValidations.js';
import {sendVerificationOtpEmail} from './emailService.js';

const registerUser = async (username, email, password) => {
  const {error, value} = registerSchema.validate({
    username,
    email,
    password,
  });

  if (error) {
    throw new AppError(error.details[0].message, 400);
  }

  const existingUser = await User.findOne({
    where: {
      email: value.email,
    },
  });

  if (existingUser) {
    throw new AppError('Email already exists', 409);
  }

  const hashedPassword = await bcrypt.hash(value.password, 10);

  const otp = randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);
  const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const newUser = await User.create({
    username: value.username,
    email: value.email,
    password: hashedPassword,
    isEmailVerified: false,
    emailVerificationOtpHash: otpHash,
    emailVerificationOtpExpiresAt: otpExpiresAt,
  });

  await sendVerificationOtpEmail(newUser.email, otp);
  return newUser;
};

const verifyEmailOtp = async (email, otp) => {
  const user = await User.findOne({
    where: {
      email: email,
    },
  });

  if (!user) {
    throw new AppError('User with email not exist', 404);
  }

  if (user.isEmailVerified) {
    throw new AppError('Email is already verified', 400);
  }

  if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpiresAt) {
    throw new AppError('OTP not found. Please request a new OTP', 400);
  }

  if (new Date() > new Date(user.emailVerificationOtpExpiresAt)) {
    throw new AppError('OTP has expired. Please request a new OTP', 400);
  }

  const isValidOtp = await bcrypt.compare(
      otp,
      user.emailVerificationOtpHash,
  );

  if (!isValidOtp) {
    throw new AppError('Invalid OTP', 400);
  }

  await user.update({
    isEmailVerified: true,
    emailVerificationOtpHash: null,
    emailVerificationOtpExpiresAt: null,
  });

  return user;
};

const loginUser = async (username, password) => {
  const {error, value} = loginSchema.validate({
    username,
    password,
  });

  if (error) {
    throw new AppError(error.details[0].message, 400);
  }

  const user = await User.findOne({
    where: {
      username: value.username,
    },
  });

  if (!user) {
    throw new AppError('Invalid username or password', 401);
  }

  const isMatch = await bcrypt.compare(value.password, user.password);

  if (!isMatch) {
    throw new AppError('Invalid username or password', 401);
  }

  const signature = config.jwt.secret;
  const tokenExpiration = config.jwt.expiresIn;

  const jwtToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
      },
      signature,
      {
        expiresIn: tokenExpiration,
      },
  );

  return {
    user,
    token: jwtToken,
  };
};

export {registerUser, loginUser, verifyEmailOtp};
