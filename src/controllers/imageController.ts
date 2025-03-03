import type { Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import type { CloudinaryResponse, TextExtractionResponse } from '../types/cloudinary.types';
import { validationResult } from 'express-validator';

export const extractTextFromImage = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { imageUrl } = req.body;
    console.log({ imageUrl });
    // Upload image to Cloudinary and request OCR
    const result = await cloudinary.uploader.upload(imageUrl, {
      ocr: 'adv_ocr'
    }) as unknown as CloudinaryResponse;

    // Check if OCR was successful
    if (result.info?.ocr?.adv_ocr?.status !== 'complete' || !result.info?.ocr?.adv_ocr?.data?.[0]?.textAnnotations?.[0]) {
      res.status(422).json({ error: 'Failed to extract text from image' });
      return;
    }

    const response: TextExtractionResponse = {
      imageUrl: result.secure_url,
      extractedText: result.info.ocr.adv_ocr.data[0].textAnnotations[0].description
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error extracting text from image:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};