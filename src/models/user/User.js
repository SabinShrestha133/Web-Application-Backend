import { DataTypes } from "sequelize";
import { sequelize } from "../../database/index.js";

export const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  firstname: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastname: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'user', // can be 'user', 'worker', 'admin'
  },
});

// Mock user for testing when database is not available
export const mockUser = {
  id: 1,
  firstname: "John",
  lastname: "Doe",
  address: "Kathmandu",
  phone: "9876543210",
  email: "john@example.com",
  password: "password123",
  role: "user",
  toJSON: function() {
    return {
      id: this.id,
      firstname: this.firstname,
      lastname: this.lastname,
      address: this.address,
      phone: this.phone,
      email: this.email,
      password: this.password,
      role: this.role
    };
  }
};