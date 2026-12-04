import { Router } from 'express';
import { readJson } from '../lib/data.js';

export const goodsRouter = Router();

goodsRouter.get('/', async (req, res, next) => {
  try {
    const products = await readJson('products.json');
    res.json(products);
  } catch (err) {
    next(err);
  }
});
