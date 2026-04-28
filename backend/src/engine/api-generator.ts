import { Express, Request, Response, Router } from 'express';
import mongoose, { Schema, Model } from 'mongoose';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

interface FieldConfig {
  type: string;
  required?: boolean;
  unique?: boolean;
  enum?: string[];
  default?: any;
  select?: boolean;
}

interface ResourceConfig {
  name: string;
  schema: Record<string, FieldConfig>;
}

interface AppConfig {
  resources: ResourceConfig[];
}

const models: Record<string, Model<any>> = {};

export function generateRoutes(app: Express, config: AppConfig) {
  if (!config.resources || !Array.isArray(config.resources)) {
    console.warn('Invalid configuration: No resources defined.');
    return;
  }

  config.resources.forEach(resource => {
    try {
      const model = createModel(resource);
      models[resource.name] = model;

      const router = createRouter(resource.name, model);
      
      // Auto-generate auth routes if schema has email and password
      if (resource.schema.email && resource.schema.password) {
        addAuthRoutes(router, model);
        console.log(`Auth routes enabled for: ${resource.name}`);
      }

      app.use(`/api/${resource.name}`, router);
      console.log(`Generated routes for: /api/${resource.name}`);
    } catch (error) {
      console.error(`Failed to generate routes for ${resource?.name || 'unknown'}:`, error);
    }
  });
}

function createModel(resource: ResourceConfig): Model<any> {
  const mongooseSchemaFields: Record<string, any> = {};

  Object.entries(resource.schema).forEach(([fieldName, fieldConfig]) => {
    const fieldSettings: any = {
      type: mapType(fieldConfig.type),
      required: fieldConfig.required || false,
      unique: fieldConfig.unique || false,
      default: fieldConfig.default,
      select: fieldConfig.select !== undefined ? fieldConfig.select : true
    };

    if (fieldConfig.enum && Array.isArray(fieldConfig.enum)) {
      fieldSettings.enum = fieldConfig.enum;
    }

    mongooseSchemaFields[fieldName] = fieldSettings;
  });

  const schema = new Schema(mongooseSchemaFields, { timestamps: true });
  
  // Use existing model if already defined (for hot-reloading)
  return mongoose.models[resource.name] || mongoose.model(resource.name, schema);
}

function mapType(type: string) {
  switch (type.toLowerCase()) {
    case 'string': return String;
    case 'number': return Number;
    case 'boolean': return Boolean;
    case 'date': return Date;
    case 'objectid': return Schema.Types.ObjectId;
    default: return String; // Fallback to string for unknown types
  }
}

import { Router } from 'express';

function createRouter(resourceName: string, model: Model<any>): Router {
  const router = Router();

  // Create
  router.post('/', async (req: Request, res: Response) => {
    try {
      const data = castData(req.body, model.schema);
      const newItem = new model(data);
      await newItem.save();
      res.status(201).json(newItem);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Read All
  router.get('/', async (req: Request, res: Response) => {
    try {
      const items = await model.find().limit(100);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Read One
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const item = await model.findById(req.params.id);
      if (!item) return res.status(404).json({ error: 'Not found' });
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const updatedItem = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!updatedItem) return res.status(404).json({ error: 'Not found' });
      res.json(updatedItem);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const deletedItem = await model.findByIdAndDelete(req.params.id);
      if (!deletedItem) return res.status(404).json({ error: 'Not found' });
      res.json({ message: 'Deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Bulk Import
  router.post('/import', async (req: Request, res: Response) => {
    try {
      const items = req.body;
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: 'Expected an array of items' });
      }
      const castedItems = items.map(item => castData(item, model.schema));
      const result = await model.insertMany(castedItems);
      res.status(201).json({ count: result.length, message: 'Import successful' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  return router;
}

function castData(data: any, schema: any) {
  const casted: any = { ...data };
  Object.keys(schema.paths).forEach(path => {
    const type = schema.paths[path].instance;
    if (type === 'Number' && data[path] !== undefined && data[path] !== '') {
      casted[path] = Number(data[path]);
    }
  });
  return casted;
}

function addAuthRoutes(router: Router, model: Model<any>) {
  // Register
  router.post('/register', async (req: Request, res: Response) => {
    try {
      const { password, ...rest } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new model({ ...rest, password: hashedPassword });
      await newUser.save();
      res.status(201).json({ message: 'User registered successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Login
  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const user = await model.findOne({ email }).select('+password');
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
      res.json({ token, user: { email: user.email, role: user.role } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
}
