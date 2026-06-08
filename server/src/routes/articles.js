import { Router } from 'express';
import Article, { toPublicArticle, ARTICLE_TYPES, ARTICLE_UNITS } from '../models/Article.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

function parseArticleBody(body) {
  const { sku, name, description, type, unitOfMeasure, quantityOnHand, minStock, averageUnitCost } = body;
  return {
    sku: String(sku ?? '').trim(),
    name: String(name ?? '').trim(),
    description: String(description ?? '').trim(),
    type: String(type ?? ''),
    unitOfMeasure: String(unitOfMeasure ?? ''),
    quantityOnHand: Number(quantityOnHand),
    minStock: Number(minStock ?? 0),
    averageUnitCost: Number(averageUnitCost),
  };
}

function validateArticleFields({ sku, name, type, unitOfMeasure, quantityOnHand, minStock, averageUnitCost }) {
  if (!sku) return 'sku_required';
  if (!name) return 'name_required';
  if (!ARTICLE_TYPES.includes(type)) return 'invalid_type';
  if (!ARTICLE_UNITS.includes(unitOfMeasure)) return 'invalid_unit';
  if (!Number.isFinite(quantityOnHand) || quantityOnHand < 0) return 'invalid_quantity';
  if (!Number.isFinite(minStock) || minStock < 0) return 'invalid_min_stock';
  if (!Number.isFinite(averageUnitCost) || averageUnitCost < 0) return 'invalid_cost';
  return null;
}

router.get('/', authenticate, async (req, res) => {
  const { type } = req.query;
  const filter = {};
  if (type) filter.type = type;

  const articles = await Article.find(filter)
    .select('sku name description type unitOfMeasure quantityOnHand minStock averageUnitCost')
    .sort({ name: 1 });

  res.json({ articles: articles.map(toPublicArticle) });
});

router.get('/:id', authenticate, async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) return res.status(404).json({ error: 'not_found' });
  res.json({ article: toPublicArticle(article) });
});

router.post('/', authenticate, async (req, res) => {
  const fields = parseArticleBody(req.body);
  const validationError = validateArticleFields(fields);
  if (validationError) return res.status(400).json({ error: validationError });

  const duplicate = await Article.findOne({ sku: fields.sku });
  if (duplicate) return res.status(409).json({ error: 'sku_exists' });

  const article = await Article.create(fields);
  res.status(201).json({ article: toPublicArticle(article) });
});

router.put('/:id', authenticate, async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) return res.status(404).json({ error: 'not_found' });

  const fields = parseArticleBody(req.body);
  const validationError = validateArticleFields(fields);
  if (validationError) return res.status(400).json({ error: validationError });

  const duplicate = await Article.findOne({ sku: fields.sku, _id: { $ne: req.params.id } });
  if (duplicate) return res.status(409).json({ error: 'sku_exists' });

  Object.assign(article, fields);
  await article.save();

  res.json({ article: toPublicArticle(article) });
});

export default router;
