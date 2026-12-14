import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import Listing from '../models/listing.model.js';
import {
  analyzeConditionWithGemini,
  suggestItemsWithGemini,
  summarizeMeetingWithGemini,
} from '../services/gemini.service.js';

const router = Router();

router.post(
  '/check-condition',
  asyncHandler(async (req, res) => {
    const { imageBase64, mimeType, imageUrl, title, description, conditionNotes, role } = req.body;
    const report = await analyzeConditionWithGemini({
      imageBase64,
      mimeType,
      imageUrl,
      title,
      description,
      conditionNotes,
      role,
    });
    return successResponse(res, 200, 'AI condition check complete', { report });
  })
);

router.post(
  '/suggest',
  asyncHandler(async (req, res) => {
    const { prompt } = req.body;
    if (!prompt || !prompt.trim()) {
      const err = new Error('Prompt is required');
      err.statusCode = 400;
      throw err;
    }
    const listings = await Listing.find({ status: 'AVAILABLE' })
      .populate('owner', 'name avatar avgRating rentalPoints itemsLentCount')
      .limit(30)
      .lean();

    const result = await suggestItemsWithGemini({ prompt, listings });
    return successResponse(res, 200, 'AI suggestions generated', result);
  })
);

router.post(
  '/summarize-meeting',
  asyncHandler(async (req, res) => {
    const { transcript, listingTitle } = req.body;
    const summary = await summarizeMeetingWithGemini({ transcript, listingTitle });
    return successResponse(res, 200, 'Meeting summary generated', { summary });
  })
);

export default router;
