import { store } from '../utils/MemoryStore';
import mongoose, { Schema, model } from 'mongoose';

let useMongo = false;

export async function tryConnectMongo(uri: string): Promise<boolean> {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 60000,
    });
    useMongo = true;
    console.log('Connected to MongoDB Atlas');
    return true;
  } catch (err) {
    useMongo = false;
    console.log('MongoDB not available, using in-memory store');
    return false;
  }
}

export function isMongoConnected(): boolean {
  return useMongo;
}

function getMemCollection(name: string) {
  return store.collection(name.toLowerCase());
}

type ModelWrapper = {
  find: (query: Record<string, any>) => Promise<any[]>;
  findOne: (query: Record<string, any>) => Promise<any | null>;
  findById: (id: string) => Promise<any | null>;
  create: (data: Record<string, any>) => Promise<any>;
  updateOne: (query: Record<string, any>, update: Record<string, any>) => Promise<any | null>;
  deleteMany: (query?: Record<string, any>) => Promise<void>;
  findWithSort: (query: Record<string, any>, sortObj: Record<string, number>) => Promise<any[]>;
  findWithPopulate: (query: Record<string, any>, sortObj: Record<string, number>) => Promise<any[]>;
};

const mongoModels: Record<string, any> = {};

function getMongoModel(name: string, schemaDef: Record<string, any>): any {
  if (!mongoModels[name]) {
    const mongoSchema = new Schema(schemaDef, { timestamps: true });
    mongoModels[name] = model(name, mongoSchema);
  }
  return mongoModels[name];
}

function mongoWrapper(model: any): ModelWrapper {
  return {
    find: async (query) => {
      const docs = await model.find(query).lean();
      return docs as any[];
    },
    findOne: async (query) => {
      const doc = await model.findOne(query).lean();
      return doc as any;
    },
    findById: async (id) => {
      const doc = await model.findById(id).lean();
      return doc as any;
    },
    create: async (data) => {
      const doc = await model.create(data);
      return doc.toObject();
    },
    updateOne: async (query, update) => {
      const doc = await model.findOneAndUpdate(query, update, { new: true }).lean();
      return doc as any;
    },
    deleteMany: async (query) => {
      await model.deleteMany(query || {});
    },
    findWithSort: async (query, sortObj) => {
      const docs = await model.find(query).sort(sortObj as any).lean();
      return docs as any[];
    },
    findWithPopulate: async (query, sortObj) => {
      const docs = await model.find(query).sort(sortObj as any).lean();
      return docs as any[];
    },
  };
}

export function getModel(name: string): ModelWrapper {
  if (useMongo) {
    const schemas: Record<string, Record<string, any>> = {
      User: {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        role: { type: String, enum: ['teacher', 'student'], required: true },
        createdAt: { type: Date, default: Date.now },
      },
      Quiz: {
        title: { type: String, required: true },
        description: { type: String, required: true },
        questions: [{
          questionText: { type: String, required: true },
          options: { type: [String], validate: (v: string[]) => v.length === 4 },
          correctAnswerIndex: { type: Number, required: true },
        }],
        timePerQuestion: { type: Number, default: 30, min: 10, max: 600 },
        createdBy: { type: String, required: true },
        createdById: { type: String, required: true },
        status: { type: String, enum: ['draft', 'published'], default: 'published' },
        createdAt: { type: Date, default: Date.now },
      },
      Submission: {
        quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
        userId: { type: String, required: true },
        studentName: { type: String, required: true },
        answers: { type: [Number], required: true },
        score: { type: Number, required: true },
        total: { type: Number, required: true },
        percentage: { type: Number, required: true },
        completedAt: { type: Date, default: Date.now },
      },
    };
    const m = getMongoModel(name, schemas[name] || {});
    return mongoWrapper(m);
  }

  const coll = getMemCollection(name);
  return {
    find: async (query) => coll.find(query),
    findOne: async (query) => coll.findOne(query),
    findById: async (id) => coll.findById(id),
    create: async (data) => {
      const doc = { ...data, createdAt: data.createdAt || new Date(), completedAt: data.completedAt || new Date() };
      return coll.insertOne(doc);
    },
    updateOne: async (query, update) => coll.updateOne(query, update),
    deleteMany: async (query) => coll.deleteMany(query || {}),
    findWithSort: async (query, sortObj) => {
      const results = await coll.find(query);
      return coll.sort(results, sortObj);
    },
    findWithPopulate: async (query, sortObj) => {
      const results = await coll.find(query);
      return coll.sort(results, sortObj);
    },
  };
}

