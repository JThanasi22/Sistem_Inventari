import { Router } from 'express';
import Article, { toPublicArticle } from '../models/Article.js';
import Product, { toPublicProduct } from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const ARTICLE_UNITS = ['MT', 'KG', 'LM', 'SQM', 'PCS'];

function mapComponents(components) {
  if (!Array.isArray(components)) return [];
  return components
    .filter((c) => c.articleId && Number.isFinite(Number(c.quantity)))
    .map((c) => ({
      articleId: c.articleId,
      quantity: Number(c.quantity),
    }));
}

function mapSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps
    .filter(
      (s) =>
        s.stepName &&
        Number.isFinite(Number(s.estimatedTimeHours)) &&
        Number.isFinite(Number(s.sequenceOrder)),
    )
    .map((s) => ({
      stepName: String(s.stepName).trim(),
      estimatedTimeHours: Number(s.estimatedTimeHours),
      sequenceOrder: Number(s.sequenceOrder),
    }));
}

function validateSteps(steps) {
  const seenOrders = new Set();
  for (const s of steps) {
    if (!s.stepName || s.estimatedTimeHours <= 0 || s.sequenceOrder < 1) {
      return { error: 'validation_error' };
    }
    if (seenOrders.has(s.sequenceOrder)) {
      return { error: 'duplicate_sequence_order' };
    }
    seenOrders.add(s.sequenceOrder);
  }
  return null;
}

function parseOutputFields(body) {
  return {
    outputQuantity: Number(body.outputQuantity),
    outputUnitOfMeasure: String(body.outputUnitOfMeasure ?? 'PCS').trim(),
    outputMinStock: Number(body.outputMinStock ?? 0),
  };
}

function validateOutputFields({ outputQuantity, outputUnitOfMeasure, outputMinStock }) {
  if (!Number.isFinite(outputQuantity) || outputQuantity <= 0) {
    return { error: 'invalid_output_quantity' };
  }
  if (!ARTICLE_UNITS.includes(outputUnitOfMeasure)) {
    return { error: 'invalid_output_unit' };
  }
  if (!Number.isFinite(outputMinStock) || outputMinStock < 0) {
    return { error: 'invalid_output_min_stock' };
  }
  return null;
}

function buildFinishedSku(product) {
  const titleSlug = String(product.title ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24) || 'PRODUCT';
  const suffix = String(product._id ?? product.id).slice(-6).toUpperCase();
  return `FG-${titleSlug}-${suffix}`;
}

async function resolveFinishedArticle(product, estimatedUnitCost) {
  const outputUnitOfMeasure = product.outputUnitOfMeasure || 'PCS';
  const outputMinStock = Number(product.outputMinStock ?? 0);
  let article = null;
  const finishedSku = buildFinishedSku(product);
  if (product.finishedArticleId) {
    article = await Article.findById(product.finishedArticleId);
  }

  if (!article) {
    article = await Article.findOne({ sku: finishedSku });
  }

  if (!article) {
    article = await Article.create({
      sku: finishedSku,
      name: product.title,
      description: product.description ?? '',
      type: 'Finished',
      unitOfMeasure: outputUnitOfMeasure,
      quantityOnHand: 0,
      minStock: outputMinStock,
      averageUnitCost: estimatedUnitCost,
    });
  }

  if (!product.finishedArticleId || String(product.finishedArticleId) !== String(article._id)) {
    product.finishedArticleId = article._id;
    await Product.findByIdAndUpdate(product._id, { $set: { finishedArticleId: article._id } });
  }

  article.name = product.title;
  article.description = product.description ?? '';
  article.type = 'Finished';
  article.unitOfMeasure = outputUnitOfMeasure;
  article.minStock = outputMinStock;
  article.averageUnitCost = estimatedUnitCost;
  await article.save();
  return article;
}

async function validateComponents(components) {
  if (components.length === 0) {
    return { error: 'components_required' };
  }

  for (const c of components) {
    if (c.quantity <= 0) {
      return { error: 'validation_error' };
    }
  }

  const articleIds = components.map((c) => String(c.articleId));
  const uniqueIds = new Set(articleIds);
  if (uniqueIds.size !== articleIds.length) {
    return { error: 'duplicate_component' };
  }

  const found = await Article.find({ _id: { $in: articleIds } }).select('_id');
  const foundIds = new Set(found.map((a) => a._id.toString()));
  const missing = articleIds.find((id) => !foundIds.has(id));
  if (missing) {
    return { error: 'component_not_found', articleId: missing };
  }

  return null;
}

router.get('/', authenticate, async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json({ products: products.map(toPublicProduct) });
});

router.get('/:id', authenticate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'not_found' });
  }
  res.json({ product: toPublicProduct(product) });
});

router.post('/', authenticate, async (req, res) => {
  const { title, description, components, steps } = req.body;
  const trimmedTitle = String(title ?? '').trim();
  const outputFields = parseOutputFields(req.body);

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const outputError = validateOutputFields(outputFields);
  if (outputError) {
    return res.status(400).json(outputError);
  }

  const mappedComponents = mapComponents(components);
  const componentError = await validateComponents(mappedComponents);
  if (componentError) {
    const status = componentError.error === 'component_not_found' ? 404 : 400;
    return res.status(status).json(componentError);
  }

  const mappedSteps = mapSteps(steps);
  if (mappedSteps.length === 0) {
    return res.status(400).json({ error: 'steps_required' });
  }
  const stepError = validateSteps(mappedSteps);
  if (stepError) {
    return res.status(400).json(stepError);
  }

  const product = await Product.create({
    title: trimmedTitle,
    description: String(description ?? '').trim(),
    outputQuantity: outputFields.outputQuantity,
    outputUnitOfMeasure: outputFields.outputUnitOfMeasure,
    outputMinStock: outputFields.outputMinStock,
    components: mappedComponents,
    steps: mappedSteps,
  });

  res.status(201).json({ product: toPublicProduct(product) });
});

router.put('/:id', authenticate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'not_found' });
  }

  const { title, description, components, steps } = req.body;
  const trimmedTitle = String(title ?? '').trim();
  const outputFields = parseOutputFields(req.body);

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const outputError = validateOutputFields(outputFields);
  if (outputError) {
    return res.status(400).json(outputError);
  }

  const mappedComponents = mapComponents(components);
  const componentError = await validateComponents(mappedComponents);
  if (componentError) {
    const status = componentError.error === 'component_not_found' ? 404 : 400;
    return res.status(status).json(componentError);
  }

  const mappedSteps = mapSteps(steps);
  if (mappedSteps.length === 0) {
    return res.status(400).json({ error: 'steps_required' });
  }
  const stepError = validateSteps(mappedSteps);
  if (stepError) {
    return res.status(400).json(stepError);
  }

  product.title = trimmedTitle;
  product.description = String(description ?? '').trim();
  product.outputQuantity = outputFields.outputQuantity;
  product.outputUnitOfMeasure = outputFields.outputUnitOfMeasure;
  product.outputMinStock = outputFields.outputMinStock;
  product.components = mappedComponents;
  product.steps = mappedSteps;
  await product.save();

  res.json({ product: toPublicProduct(product) });
});

router.post('/:id/produce', authenticate, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'not_found' });
  }

  if (product.components.length === 0) {
    return res.status(400).json({ error: 'components_required' });
  }

  const articleIds = product.components.map((c) => String(c.articleId));
  const articles = await Article.find({ _id: { $in: articleIds } }).select(
    'name sku unitOfMeasure quantityOnHand averageUnitCost',
  );
  const articlesMap = new Map(articles.map((a) => [a._id.toString(), a]));

  const shortages = [];
  let totalMaterialCost = 0;
  for (const comp of product.components) {
    const article = articlesMap.get(String(comp.articleId));
    if (!article || article.quantityOnHand < comp.quantity) {
      shortages.push({
        articleId: String(comp.articleId),
        name: article?.name ?? 'Unknown',
        sku: article?.sku ?? '',
        unitOfMeasure: article?.unitOfMeasure ?? '',
        required: comp.quantity,
        available: article?.quantityOnHand ?? 0,
      });
      continue;
    }
    totalMaterialCost += comp.quantity * (article.averageUnitCost ?? 0);
  }

  if (shortages.length > 0) {
    return res.status(400).json({ error: 'insufficient_stock', shortages });
  }

  for (const comp of product.components) {
    await Article.findByIdAndUpdate(comp.articleId, {
      $inc: { quantityOnHand: -comp.quantity },
    });
  }

  const producedQuantity = Number(product.outputQuantity ?? 1);
  const estimatedUnitCost = Number((totalMaterialCost / producedQuantity).toFixed(4));
  const finishedArticle = await resolveFinishedArticle(product, estimatedUnitCost);
  finishedArticle.quantityOnHand += producedQuantity;
  await finishedArticle.save();

  res.json({ success: true, article: toPublicArticle(finishedArticle) });
});

router.delete('/:id', authenticate, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'not_found' });
  }
  res.json({ success: true });
});

export default router;
