import { Review } from '../../models/review/Review.js';
import { User } from '../../models/user/User.js';
import { Appointment } from '../../models/appointment/Appointment.js';
import { sequelize } from '../../database/index.js';
import path from 'path';
import fs from 'fs';

// Create a new review
export const createReview = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { appointmentId, rating, comment } = req.body;
    const userId = req.user.id;
    let imagePath = null;

    // Validate input
    if (!appointmentId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID, rating, and comment are required'
      });
    }

    // Check if appointment exists and belongs to user
    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    if (appointment.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only review your own appointments'
      });
    }

    if (appointment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed appointments'
      });
    }

    // Check if review already exists for this appointment
    const existingReview = await Review.findOne({
      where: { appointmentId, userId }
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this appointment'
      });
    }

    // Handle image upload
    if (req.file) {
      const timestamp = Date.now();
      const fileName = `review_${timestamp}_${req.file.originalname}`;
      imagePath = `/uploads/${fileName}`;
      
      // Move file to uploads directory
      const uploadPath = path.join(process.cwd(), 'uploads', fileName);
      fs.writeFileSync(uploadPath, req.file.buffer);
    }

    // Create review
    const review = await Review.create({
      userId,
      appointmentId,
      rating: parseInt(rating),
      comment,
      image: imagePath
    }, { transaction });

    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review
    });

  } catch (error) {
    await transaction.rollback();
    console.error('Error creating review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create review',
      error: error.message
    });
  }
};

// Get user's reviews
export const getUserReviews = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const reviews = await Review.findAndCountAll({
      where: { userId },
      include: [
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['vehicleType', 'vehicleName', 'date', 'time', 'status']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: reviews.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reviews.count / limit),
        totalItems: reviews.count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message
    });
  }
};

// Get worker reviews (reviews for appointments assigned to worker)
export const getWorkerReviews = async (req, res) => {
  try {
    const workerId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Get appointments assigned to this worker
    const appointments = await Appointment.findAll({
      where: { 
        status: 'completed',
        // Assuming there's a workerId field or we need to add it
        // For now, we'll get all completed appointments
      },
      attributes: ['id']
    });

    const appointmentIds = appointments.map(apt => apt.id);

    const reviews = await Review.findAndCountAll({
      where: {
        appointmentId: appointmentIds
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstname', 'lastname', 'email']
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['vehicleType', 'vehicleName', 'date', 'time', 'status']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: reviews.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reviews.count / limit),
        totalItems: reviews.count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching worker reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch worker reviews',
      error: error.message
    });
  }
};

// Get all reviews (admin only)
export const getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, userId, rating, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (userId) whereClause.userId = userId;
    if (rating) whereClause.rating = rating;

    const reviews = await Review.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstname', 'lastname', 'email']
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['vehicleType', 'vehicleName', 'date', 'time', 'status']
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: reviews.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reviews.count / limit),
        totalItems: reviews.count,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching all reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message
    });
  }
};

// Update review (user can only update their own reviews)
export const updateReview = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;
    let imagePath = null;

    const review = await Review.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own reviews'
      });
    }

    // Handle image upload
    if (req.file) {
      const timestamp = Date.now();
      const fileName = `review_${timestamp}_${req.file.originalname}`;
      imagePath = `/uploads/${fileName}`;
      
      // Move file to uploads directory
      const uploadPath = path.join(process.cwd(), 'uploads', fileName);
      fs.writeFileSync(uploadPath, req.file.buffer);
    }

    // Update review
    const updateData = {};
    if (rating) updateData.rating = parseInt(rating);
    if (comment) updateData.comment = comment;
    if (imagePath) updateData.image = imagePath;

    await review.update(updateData, { transaction });
    await transaction.commit();

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: review
    });

  } catch (error) {
    await transaction.rollback();
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update review',
      error: error.message
    });
  }
};

// Delete review
export const deleteReview = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const review = await Review.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Only allow user to delete their own review or admin to delete any review
    if (review.userId !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews'
      });
    }

    // Delete associated image if exists
    if (review.image) {
      const imagePath = path.join(process.cwd(), review.image.substring(1));
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await review.destroy({ transaction });
    await transaction.commit();

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    await transaction.rollback();
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete review',
      error: error.message
    });
  }
};

// Get public reviews (for homepage display)
export const getPublicReviews = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const reviews = await Review.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstname', 'lastname']
        },
        {
          model: Appointment,
          as: 'appointment',
          attributes: ['vehicleType', 'vehicleName']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: reviews
    });

  } catch (error) {
    console.error('Error fetching public reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch public reviews',
      error: error.message
    });
  }
};