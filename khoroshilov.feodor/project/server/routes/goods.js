import {Router as createRouter} from 'express';
import {readJson} from '../lib/data.js';

export const goodsRouter = createRouter();

goodsRouter.get('/', async (req, res, next) => {
  try {
    const products = await readJson('products.json');
    res.json(products);
  } catch (err) {
    next(err);
  }
});
