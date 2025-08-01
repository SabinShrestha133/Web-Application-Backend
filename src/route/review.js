import express from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/token-middleware.js';
import {
  createReview,
  getUserReviews,
  getWorkerReviews,
  getAllReviews,
  updateReview,
  deleteReview,
  getPublicReviews
} from '../controller/review/reviewController.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Public routes (no authentication required)
router.get('/public', getPublicReviews);

// Protected routes (authentication required)
router.use(authenticateToken);

// User routes
router.post('/', upload.single('image'), createReview);
router.get('/user', getUserReviews);
router.put('/:id', upload.single('image'), updateReview);
router.delete('/:id', deleteReview);

// Worker routes
router.get('/worker', getWorkerReviews);

// Admin routes
router.get('/admin', getAllReviews);

export default router;