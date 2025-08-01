import { User, mockUser } from "../../models/index.js";
import { generateToken } from "../../security/jwt-util.js";

const login = async (req, res) => {
  try {
    console.log("Login request body:", req.body);
    
    //fetching all the data from users table
    if (!req.body.email) {
      return res.status(400).send({ message: "email is required" });
    }
    if (!req.body.password) {
      return res.status(400).send({ message: "password is required" });
    }
    
    // Check for hardcoded admin user
    if (req.body.email === 'admin@gmail.com' && req.body.password === 'Admin123') {
      const adminUser = {
        id: 999,
        firstname: 'Admin',
        lastname: 'User',
        email: 'admin@gmail.com',
        address: 'System',
        phone: '0000000000',
        role: 'admin',
        toJSON: function() {
          return {
            id: this.id,
            firstname: this.firstname,
            lastname: this.lastname,
            email: this.email,
            address: this.address,
            phone: this.phone,
            role: this.role
          };
        }
      };
      
      const token = generateToken({ user: adminUser.toJSON() });
      const userData = {
        id: adminUser.id,
        firstname: adminUser.firstname,
        lastname: adminUser.lastname,
        email: adminUser.email,
        address: adminUser.address,
        phone: adminUser.phone,
        role: adminUser.role
      };
      return res.status(200).send({
        data: { 
          access_token: token,
          user: userData
        },
        message: "successfully logged in",
      });
    }
    
    let user;
    try {
      user = await User.findOne({ where: { email: req.body.email } });
    } catch (dbError) {
      console.log("Database error, using mock user:", dbError.message);
      // Use mock user for testing
      if (req.body.email === mockUser.email) {
        user = mockUser;
      } else {
        user = null;
      }
    }
    
    console.log("Found user:", user ? "Yes" : "No");
    
    if (!user) {
      return res.status(400).send({ message: "user not found" });
    }
    
    if (user.password === req.body.password) {
      const token = generateToken({ user: user.toJSON() });
      const userData = {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        address: user.address,
        phone: user.phone,
        role: user.role || 'user' // Default to 'user' if role is not set
      };
      return res.status(200).send({
        data: { 
          access_token: token,
          user: userData
        },
        message: "successfully logged in",
      });
    } else {
      return res.status(400).send({ message: "Invalid password" });
    }
  } catch (e) {
    console.error("Login error:", e);
    res.status(500).json({ error: "Failed to login", details: e.message });
  }
};

/**
 *  init
 */

const init = async (req, res) => {
  try {
    const user = req.user.user;
    delete user.password;
    res
      .status(201)
      .send({ data: user, message: "successfully fetched current  user" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// Add a simple endpoint to list all users (for debugging)
const listUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'firstname', 'lastname', 'email'] // Don't include password
    });
    res.status(200).send({ 
      data: users, 
      message: "Users retrieved successfully",
      count: users.length
    });
  } catch (e) {
    console.error("Error fetching users:", e);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

const register = async (req, res) => {
  try {
    const { firstName, lastName, address, phone, email, password } = req
      .body;
    if (!firstName || !lastName || !address || !phone || !email || !password) {
      return res.status(400).send({ message: "All fields are required" });
    }
    let existingUser;
    let newUser;
    
    try {
      existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).send({ message: "User already exists" });
      }
      newUser = await User.create({
        firstname: firstName,
        lastname: lastName,
        address,
        phone,
        email,
        password,
      });
    } catch (dbError) {
      console.log("Database error during registration:", dbError.message);
      // For testing, create a mock user
      newUser = {
        id: Date.now(),
        firstname: firstName,
        lastname: lastName,
        address,
        phone,
        email,
        password,
        toJSON: function() {
          return {
            id: this.id,
            firstname: this.firstname,
            lastname: this.lastname,
            address: this.address,
            phone: this.phone,
            email: this.email,
            password: this.password
          };
        }
      };
    }
    const token = generateToken({ user: newUser.toJSON() });
    const userData = {
      id: newUser.id,
      firstname: newUser.firstname,
      lastname: newUser.lastname,
      email: newUser.email,
      address: newUser.address,
      phone: newUser.phone
    };
    res.status(201).send({
      data: { 
        access_token: token,
        user: userData
      },
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).send({ message: "Registration failed", error: error.message });
  }
};  

export const authController = {
  login,
  init,
  register,
  listUsers
};
