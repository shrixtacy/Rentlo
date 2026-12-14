import { Router } from 'express';
import {
  createBookingController,
  getBookingById,
  updateBookingStatusController,
  handoverInspection,
  returnInspection,
  getMyBookings,
  scanHandoverQR,
  scanReturnQR,
  endRentalEarly,
  requestBookingExtension,
  respondBookingExtension,
  saveMeetingSummary,
} from '../controllers/booking.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { uploadHandoverPhotos, uploadReturnPhotos } from '../middlewares/upload.middleware.js';

const router = Router();

router.post('/', verifyToken, createBookingController);
router.get('/my', verifyToken, getMyBookings);
router.get('/', verifyToken, getMyBookings);
router.post('/scan-handover', verifyToken, scanHandoverQR);
router.post('/scan-return', verifyToken, scanReturnQR);
router.get('/:id', verifyToken, getBookingById);
router.patch('/:id/status', verifyToken, updateBookingStatusController);
router.post('/:id/extend-request', verifyToken, requestBookingExtension);
router.patch('/:id/extend-respond', verifyToken, respondBookingExtension);
router.post('/:id/end-early', verifyToken, endRentalEarly);
router.patch('/:id/meeting-summary', verifyToken, saveMeetingSummary);
router.post('/:id/handover', verifyToken, uploadHandoverPhotos, handoverInspection);
router.post('/:id/return', verifyToken, uploadReturnPhotos, returnInspection);

export default router;
