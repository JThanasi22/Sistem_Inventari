import { Router } from 'express';
import Article, { toPublicArticle } from '../models/Article.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { type } = req.query;
  const filter = {};
  if (type) {
    filter.type = type;
  }

  const articles = await Article.find(filter)
    .select('sku name type unitOfMeasure quantityOnHand averageUnitCost')
    .sort({ name: 1 });

  res.json({ articles: articles.map(toPublicArticle) });
});

export default router;
