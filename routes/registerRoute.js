import express from 'express';
const router = express.Router();
import { register } from '../controllers/registration.js';

const registerRoute = router.post('/register', register)

export default registerRoute;
