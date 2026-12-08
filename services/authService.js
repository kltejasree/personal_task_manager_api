import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {User} from '../models/index.js';
import AppError from '../utils/AppError.js';
import config from '../config/index.js';
import {
  registerSchema,
  loginSchema,
} from '../validations/authValidations.js';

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

  const newUser = await User.create({
    username: value.username,
    email: value.email,
    password: hashedPassword,
  });

  return newUser;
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

export {registerUser, loginUser};
