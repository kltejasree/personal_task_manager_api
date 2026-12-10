import express from 'express';
const router = express.Router();
import {register} from '../controllers/registrationController.js';
import rateLimiter from '../middleware/rateLimiter.js';
const registerRoute = router.post('/register', rateLimiter, register);
export default registerRoute;
