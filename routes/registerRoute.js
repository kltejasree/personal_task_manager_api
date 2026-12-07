import express from 'express';
const router = express.Router();
import { register } from '../controllers/registration.js';
import rateLimiter from '../middleware/rateLimiter.js';
const registerRoute = router.post('/register', rateLimiter, register);
export default registerRoute;
