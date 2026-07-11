import 'dotenv/config';
import './instrument.js';
import { createApp } from './app.js';
import { ensureProductImagesBucket } from './services/storage.service.js';

const app = createApp();
const port = process.env.PORT || 4000;

ensureProductImagesBucket();

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
