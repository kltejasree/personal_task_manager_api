import { loginUser } from '../services/authService.js';
import logger from '../utils/logger.js';

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const result = await loginUser(username, password);
        logger.info(`User ${username} logged in successfully`);
        return res.status(200).json({
            message: 'Login successful',
            token: result.token
        });
        

    } catch (error) {
        next(error);
    };
};

export { login };