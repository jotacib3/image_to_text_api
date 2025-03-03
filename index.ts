import express from 'express';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import cors from 'cors';
import helmet from 'helmet';
import { body } from 'express-validator';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { extractTextFromImage } from './src/controllers/imageController';
import type { CloudinaryConfig } from './src/types/cloudinary.types';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Configure Cloudinary
const cloudinaryConfig: CloudinaryConfig = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || ''
};

cloudinary.config({
  cloud_name: cloudinaryConfig.cloudName,
  api_key: cloudinaryConfig.apiKey,
  api_secret: cloudinaryConfig.apiSecret,
  secure: true
});

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Load Swagger documentation
const swaggerDocument = YAML.load('./swagger.yaml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Image to Text API is running' });
});

// Validation middleware
const validateImageUrl = [
  body('imageUrl')
    .isURL()
    .withMessage('Please provide a valid image URL')
];

// API Routes
app.post('/api/extract-text', validateImageUrl, extractTextFromImage);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
});