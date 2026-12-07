import jwt from 'jsonwebtoken';
import config from '../config/index.js';

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if(!token || !token.startsWith('Bearer')) {
            res.status(401).json({
                message: 'Bearer token Missing'
            })
        }

        const authToken = token.split('Bearer ')[1];
        const validate = jwt.verify(authToken, config.jwt.secret)
        req.user = validate;
        next();
        
    } catch(error) {
        return res.status(401).json({
            message: `Invalid or expired token ${error}`

        });
    }
}

export {authMiddleware}
