import { Router } from 'express';
import Article from '../models/Article.js';
import Product, { toPublicProduct } from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

function mapComponents(components) {
  if (!Array.isArray(components)) return [];
  return components
    .filter((c) => c.articleId && c.quantity != null)
    .map((c) => ({
      articleId: c.articleId,
      quantity: Number(c.quantity),
    }));
}

function mapSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps
    .filter((s) => s.stepName && s.estimatedTimeHours != null && s.sequenceOrder != null)
    .map((s) => ({
      stepName: String(s.stepName).trim(),
      estimatedTimeHours: Number(s.estimatedTimeHours),
      sequenceOrder: Number(s.sequenceOrder),
    }));
}

function validateSteps(steps) {
  for (const s of steps) {
    if (!s.stepName || s.estimatedTimeHours < 0 || s.sequenceOrder < 1) {
      return { error: 'validation_error' };
    }
  }
  return null;
}

async function validateComponents(components) {
  if (components.length === 0) {
    return { error: 'components_required' };
  }

  for (const c of components) {
    if (c.quantity < 0) {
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

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const mappedComponents = mapComponents(components);
  const componentError = await validateComponents(mappedComponents);
  if (componentError) {
    const status = componentError.error === 'component_not_found' ? 404 : 400;
    return res.status(status).json(componentError);
  }

  const mappedSteps = mapSteps(steps);
  const stepError = validateSteps(mappedSteps);
  if (stepError) {
    return res.status(400).json(stepError);
  }

  const product = await Product.create({
    title: trimmedTitle,
    description: String(description ?? '').trim(),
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

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const mappedComponents = mapComponents(components);
  const componentError = await validateComponents(mappedComponents);
  if (componentError) {
    const status = componentError.error === 'component_not_found' ? 404 : 400;
    return res.status(status).json(componentError);
  }

  const mappedSteps = mapSteps(steps);
  const stepError = validateSteps(mappedSteps);
  if (stepError) {
    return res.status(400).json(stepError);
  }

  product.title = trimmedTitle;
  product.description = String(description ?? '').trim();
  product.components = mappedComponents;
  product.steps = mappedSteps;
  await product.save();

  res.json({ product: toPublicProduct(product) });
});

router.delete('/:id', authenticate, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'not_found' });
  }
  res.json({ success: true });
});

export default router;
