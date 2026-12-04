import express from 'express';
const router = express.Router();
import { login }from '../controllers/login.js'

const loginRoute = router.post('/login', login);

export {loginRoute};