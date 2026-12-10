import express from 'express';
const router = express.Router();
import {login} from '../controllers/loginController.js';
import rateLimiter from '../middleware/rateLimiter.js';
const loginRoute = router.post('/login', rateLimiter, login);
export {loginRoute};
