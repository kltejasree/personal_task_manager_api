import { registerUser } from '../services/authService.js';
import logger from '../utils/logger.js';

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        };

        const newUser = await registerUser(username, email, password);
        logger.info("Registration Successful")

        return res.status(201).json({
            message: 'Registration Successful',
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            },
        });

    } catch (err) {
        if (err.message === 'User already exists') {
            return res.status(409).json({
                message: err.message
            });
        };

        return res.status(500).json({
            message: 'Registration Failed',
            error: err.message
        });
    };
};

export {register};

