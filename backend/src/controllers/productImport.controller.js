import { importProductsFromCsv } from '../services/productImport.service.js';

export async function importProducts(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No CSV file provided' });
    const summary = await importProductsFromCsv(req.file.buffer);
    res.status(200).json(summary);
  } catch (err) {
    next(err);
  }
}
