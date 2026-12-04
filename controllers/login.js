import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import jwt from 'jsonwebtoken'

const login = async (req, res) => {

    try {
        const {username, password} = req.body;
        const user = await User.findOne({
            where: {
                username: username
            }
        })
        if(!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
       
        const isMatch = await bcrypt.compare(password, user.password)
        if(isMatch) {
            const signature = process.env.JWT_SECRET;
            const tokenExpiration = process.env.JWT_EXPIRES_IN;
            const jwtToken = jwt.sign(
                {
                    id: user.id,
                    username: user.username
                }, signature, {expiresIn: tokenExpiration}
            )

            
            return res.status(200).json({
                message: 'Login successful',
                token: jwtToken
            })
        } else {
            return res.status(401).json({
                message: 'Incorrect Password'
            })
        }
        

        

    } catch(err) {
        console.log("error occurred", err);

        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}
export { login }

