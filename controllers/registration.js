import bcrypt from 'bcrypt';
import { User } from '../models/index.js';

const register = async(req, res) => {
    try {
        const {username, email, password} = req.body;

        if(!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const existingUser = await User.findOne({
            where: {
                email
            }
        })

        if(!existingUser) {
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = await User.create({
                username,
                email,
                password: hashedPassword
            });


            return res.status(201).json({
                message: "Registration Successful",
                user: {
                    id: newUser.id,
                    username: newUser.username,
                    email: newUser.email
                }

            })
        } else {
            return res.status(409).json({
                "message": "User already Exist"
            })
        }
        
    } catch(err) {
        res.status(500).json({
            message: "Registration Failed",
            error: err.message
        });
    }
};

export { register };