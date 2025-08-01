import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'

dotenv.config();

export const sequelize = new Sequelize(
  process.env.DB_NAME || 'Vehicledb',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

export const db = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully");
    
    await sequelize.sync({ alter: true });
    console.log("Database synchronized successfully");
  } catch (e) {
    console.error("Failed to connect to database:", e);
    console.log("Starting server without database connection...");
  }
}



