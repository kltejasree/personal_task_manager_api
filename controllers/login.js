import { loginUser } from '../services/authService.js';

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        const result = await loginUser(username, password);

        return res.status(200).json({
            message: 'Login successful',
            token: result.token
        });

    } catch (error) {
        next(error);
    }
};

export { login };