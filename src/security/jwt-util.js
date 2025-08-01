import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config();

const generateToken = (payload) => {
    const options = {
      expiresIn: process.env.expiresIn || '24h', // Token expiration time
    };
    return jwt.sign(payload, process.env.secretkey || 'your-secret-key', options);
  };
  
  export {
    generateToken,
  }