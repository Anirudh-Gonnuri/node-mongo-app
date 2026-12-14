// MongoDB-backed notes store (official driver).
const { MongoClient } = require('mongodb');

async function createMongoStore(url) {
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const notes = client.db().collection('notes');
  return {
    ping: () => client.db().command({ ping: 1 }),
    list: () => notes.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(100).toArray(),
    add: async (text) => {
      const note = { text, createdAt: new Date() };
      await notes.insertOne({ ...note });
      return note;
    },
    close: () => client.close(),
  };
}

module.exports = { createMongoStore };
