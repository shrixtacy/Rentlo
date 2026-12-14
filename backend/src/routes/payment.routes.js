import { Router } from 'express';
import {
  createOrder,
  verifyPaymentController,
  payWithWalletController,
  webhook,
} from '../controllers/payment.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/order', verifyToken, createOrder);
router.post('/create-order', verifyToken, createOrder);
router.post('/verify', verifyToken, verifyPaymentController);
router.post('/pay-wallet', verifyToken, payWithWalletController);
router.post('/webhook', webhook);

export default router;
