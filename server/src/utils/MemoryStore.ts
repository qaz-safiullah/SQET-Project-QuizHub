type Document = Record<string, any> & { _id: string; __v?: number };

class MemoryCollection {
  private docs: Map<string, Document> = new Map();
  private counter = 0;

  private generateId(): string {
    this.counter++;
    return `mem_${Date.now()}_${this.counter}`;
  }

  async find(query: Record<string, any> = {}): Promise<Document[]> {
    let results = Array.from(this.docs.values());
    for (const [key, val] of Object.entries(query)) {
      if (key === '$or' || key === '$and') continue;
      results = results.filter((doc) => {
        const docVal = doc[key];
        if (typeof val === 'object' && val !== null) {
          if (val.$regex) {
            return new RegExp(val.$regex, val.$options || '').test(String(docVal));
          }
          if (val.$ne !== undefined) return docVal !== val.$ne;
          if (val.$in) return val.$in.includes(docVal);
          return true;
        }
        return docVal === val;
      });
    }
    return results;
  }

  async findOne(query: Record<string, any> = {}): Promise<Document | null> {
    const results = await this.find(query);
    return (results[0] as Document) || null;
  }

  async findById(id: string): Promise<Document | null> {
    return (this.docs.get(id) as Document) || null;
  }

  async insertOne(data: Record<string, any>): Promise<Document> {
    const _id: string = data._id || this.generateId();
    const doc: Document = { ...data, _id, __v: 0 };
    this.docs.set(_id, doc);
    return { ...doc };
  }

  async updateOne(query: Record<string, any>, update: Record<string, any>): Promise<Document | null> {
    const doc = await this.findOne(query);
    if (!doc) return null;
    const setData = update.$set || update;
    Object.assign(doc, setData);
    this.docs.set(doc._id, doc);
    return { ...doc };
  }

  async deleteMany(query: Record<string, any> = {}): Promise<void> {
    if (Object.keys(query).length === 0) {
      this.docs.clear();
      return;
    }
    const toRemove = await this.find(query);
    for (const doc of toRemove) {
      this.docs.delete(doc._id);
    }
  }

  sort(results: Document[], sortObj: Record<string, number>): Document[] {
    return results.sort((a, b) => {
      for (const [key, dir] of Object.entries(sortObj)) {
        if (a[key] < b[key]) return -1 * dir;
        if (a[key] > b[key]) return 1 * dir;
      }
      return 0;
    });
  }

  populate(docs: Document[], field: string, refCollection: MemoryCollection, refField: string): Document[] {
    return docs.map((doc) => {
      const refId = doc[field] as string | undefined;
      if (refId && typeof refId === 'string') {
        const refDoc = refCollection.docs.get(refId);
        if (refDoc) {
          const populated = { ...refDoc } as any;
          if (refField !== '_id') {
            doc[field] = { _id: refId, [refField]: populated[refField] };
          } else {
            doc[field] = populated;
          }
        }
      }
      return doc;
    });
  }
}

class MemoryStore {
  collections: Map<string, MemoryCollection> = new Map();

  collection(name: string): MemoryCollection {
    if (!this.collections.has(name)) {
      this.collections.set(name, new MemoryCollection());
    }
    return this.collections.get(name)!;
  }
}

export const store = new MemoryStore();
