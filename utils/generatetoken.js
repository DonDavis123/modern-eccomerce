import jwt from 'jsonwebtoken';

 export const generateToken = (id) => {
    // This signs a new token containing the user's ID and your secret key
    // It automatically sets the token to expire in 30 days
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

