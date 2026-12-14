const { createApp } = require('./app');
const { createMongoStore } = require('./store');

const PORT = Number(process.env.PORT) || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/notes';

async function main() {
  const store = await createMongoStore(MONGO_URL);
  const server = createApp(store).listen(PORT, () => console.log(`notes app listening on :${PORT}`));
  const shutdown = () => server.close(() => store.close().finally(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('failed to start:', err.message);
  process.exit(1);
});
