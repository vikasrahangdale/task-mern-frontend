import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateRoutes } from './engine/api-generator';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Placeholder for the dynamic config
const appConfig = {
  resources: [
    {
      name: 'users',
      schema: {
        email: { type: 'string', required: true, unique: true },
        password: { type: 'string', required: true, select: false },
        role: { type: 'string', enum: ['admin', 'editor', 'viewer'], default: 'viewer' }
      }
    },
    {
      name: 'products',
      schema: {
        name: { type: 'string', required: true },
        price: { type: 'number', required: true },
        stock: { type: 'number', default: 0 },
        category: { type: 'string', enum: ['Electronics', 'Clothing', 'Home', 'Books'] },
        description: { type: 'string' }
      }
    },
    {
      name: 'orders',
      schema: {
        orderId: { type: 'string', required: true, unique: true },
        customerName: { type: 'string', required: true },
        totalAmount: { type: 'number' },
        status: { type: 'string', enum: ['Pending', 'Shipped', 'Delivered'], default: 'Pending' }
      }
    }
  ]
};

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dynamic-app';
mongoose.connect(mongoUri)
  .then(() => {
    console.log('Connected to MongoDB');
    
    // Generate dynamic routes based on config
    generateRoutes(app, appConfig);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => console.error('MongoDB connection error:', err));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});
