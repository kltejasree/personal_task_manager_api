import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import AppError from '../utils/AppError.js';


const registerUser = async (username, email, password) => {

    if(!username) {
        throw new AppError("Username is required", 400)
    }

    if(!email) {
        throw new AppError("Email is required", 400)
    }

    if(!password) {
        throw new AppError("Password is required", 400)
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(email)) {
        throw new AppError("Invalid email format", 400)
    }

    if(password.length < 8) {
        throw new AppError("Password must contain at least 8 characters", 400)
    }



    const existingUser = await User.findOne({
        where: {
            email
        }
    });

    if (existingUser) {
        throw new AppError('Email already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
        username,
        email,
        password: hashedPassword
    });

    return newUser;
};


const loginUser = async (username, password) => {
    if(!username) {
        throw new AppError("Username is required", 400)
    }

    if(!password) {
        throw new AppError("Password is required", 400)
    }

    const user = await User.findOne({
        where: {
            username
        }
    });

    if (!user) {
        throw new AppError('Invalid username or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw new AppError('Invalid username or password', 401);
    }

    const signature = process.env.JWT_SECRET;
    const tokenExpiration = process.env.JWT_EXPIRES_IN;

    const jwtToken = jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        signature,
        {
            expiresIn: tokenExpiration
        }
    );

    return {
        user,
        token: jwtToken
    };
};

export { registerUser, loginUser };