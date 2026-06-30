import { store } from './MemoryStore';

function getCollection(name: string) {
  return store.collection(name.toLowerCase());
}

export function createMemoryModel(name: string) {
  const coll = getCollection(name);

  const model = {
    find: async (query: Record<string, any> = {}) => {
      const results = await coll.find(query);
      if (query._id && results.length === 0) return [];
      return results;
    },
    findOne: async (query: Record<string, any> = {}) => {
      const result = await coll.findOne(query);
      return result;
    },
    findById: async (id: string) => {
      return coll.findById(id);
    },
    create: async (data: Record<string, any>) => {
      const doc = { ...data, createdAt: data.createdAt || new Date(), completedAt: data.completedAt || new Date() };
      return coll.insertOne(doc);
    },
    deleteMany: async (query: Record<string, any> = {}) => {
      await coll.deleteMany(query);
    },
    findWithSort: async (query: Record<string, any> = {}, sortObj: Record<string, number> = {}) => {
      const results = await coll.find(query);
      return coll.sort(results, sortObj);
    },
    findWithPopulate: async (query: Record<string, any> = {}, sortObj: Record<string, number> = {}) => {
      const results = await coll.find(query);
      return coll.sort(results, sortObj);
    },
    findByIdAndPopulate: async (id: string, populateField: string, refName: string, targetField: string) => {
      const doc = await coll.findById(id);
      if (!doc) return null;
      const refColl = getCollection(refName);
      const populated = coll.populate([doc], populateField, refColl, targetField);
      return populated[0] || null;
    },
    findAndPopulateAll: async (sortObj: Record<string, number> = {}) => {
      const results = await coll.find({});
      return coll.sort(results, sortObj);
    },
  };

  return model;
}

export const MemoryModels = {
  User: createMemoryModel('User'),
  Quiz: createMemoryModel('Quiz'),
  Submission: createMemoryModel('Submission'),
};
