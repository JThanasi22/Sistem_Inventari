import { Router } from 'express';
import Article from '../models/Article.js';
import WorkOrder, { toPublicWorkOrder } from '../models/WorkOrder.js';
import { authenticate } from '../middleware/auth.js';
import {
  computeEstimatedDeliveryDate,
  validateSufficientStock,
  completeWorkOrder,
} from '../services/workOrderService.js';

const router = Router();

function mapMaterials(materials) {
  if (!Array.isArray(materials)) return [];
  return materials
    .filter((m) => m.articleId && m.quantityConsumed != null)
    .map((m) => ({
      articleId: m.articleId,
      quantityConsumed: Number(m.quantityConsumed),
    }));
}

function mapRouting(routing) {
  if (!Array.isArray(routing)) return [];
  return routing
    .filter((r) => r.stepName && r.durationHours != null && r.sequenceOrder != null)
    .map((r) => ({
      stepName: String(r.stepName).trim(),
      durationHours: Number(r.durationHours),
      sequenceOrder: Number(r.sequenceOrder),
      status: r.status === 'Complete' ? 'Complete' : 'Pending',
    }));
}

router.get('/', authenticate, async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['Draft', 'In_Progress', 'Completed'].includes(status)) {
    filter.status = status;
  }

  const workOrders = await WorkOrder.find(filter).sort({ createdAt: -1 });
  res.json({ workOrders: workOrders.map(toPublicWorkOrder) });
});

router.post('/', authenticate, async (req, res) => {
  const { targetArticleId, expectedQuantity, materials, routing } = req.body;

  if (!targetArticleId || expectedQuantity == null || expectedQuantity < 0) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const targetArticle = await Article.findById(targetArticleId);
  if (!targetArticle) {
    return res.status(404).json({ error: 'target_not_found' });
  }

  const mappedMaterials = mapMaterials(materials);
  const mappedRouting = mapRouting(routing);

  for (const m of mappedMaterials) {
    if (m.quantityConsumed < 0) {
      return res.status(400).json({ error: 'validation_error' });
    }
  }

  if (mappedMaterials.length > 0) {
    const materialIds = mappedMaterials.map((m) => m.articleId);
    const found = await Article.find({ _id: { $in: materialIds } }).select('_id');
    const foundIds = new Set(found.map((a) => a._id.toString()));
    const missing = materialIds.find((id) => !foundIds.has(String(id)));
    if (missing) {
      return res.status(404).json({ error: 'material_not_found', articleId: missing });
    }
  }

  for (const r of mappedRouting) {
    if (r.durationHours < 0 || r.sequenceOrder < 1) {
      return res.status(400).json({ error: 'validation_error' });
    }
  }

  const createdAt = new Date();
  const estimatedDeliveryDate = computeEstimatedDeliveryDate(createdAt, mappedRouting);

  const workOrder = await WorkOrder.create({
    targetArticleId,
    expectedQuantity: Number(expectedQuantity),
    status: 'Draft',
    materials: mappedMaterials,
    routing: mappedRouting,
    estimatedDeliveryDate,
    createdAt,
  });

  res.status(201).json({ workOrder: toPublicWorkOrder(workOrder) });
});

router.put('/:id/start', authenticate, async (req, res) => {
  const workOrder = await WorkOrder.findById(req.params.id);
  if (!workOrder) {
    return res.status(404).json({ error: 'not_found' });
  }
  if (workOrder.status !== 'Draft') {
    return res.status(409).json({ error: 'invalid_status', current: workOrder.status });
  }

  const shortages = await validateSufficientStock(workOrder);
  if (shortages.length > 0) {
    return res.status(409).json({ error: 'insufficient_stock', shortages });
  }

  workOrder.status = 'In_Progress';
  workOrder.startedAt = new Date();
  await workOrder.save();

  res.json({ workOrder: toPublicWorkOrder(workOrder) });
});

router.post('/:id/complete', authenticate, async (req, res) => {
  const { actualProducedQuantity, materialConsumptions } = req.body;

  try {
    const workOrder = await completeWorkOrder(req.params.id, {
      actualProducedQuantity: Number(actualProducedQuantity),
      materialConsumptions,
    });
    res.json({ workOrder: toPublicWorkOrder(workOrder) });
  } catch (err) {
    if (err.code === 'not_found') {
      return res.status(404).json({ error: 'not_found' });
    }
    if (err.code === 'invalid_status') {
      return res.status(409).json({ error: 'invalid_status' });
    }
    if (err.code === 'invalid_quantity' || err.code === 'validation_error') {
      return res.status(400).json({ error: err.code });
    }
    if (err.code === 'division_by_zero') {
      return res.status(400).json({ error: 'division_by_zero' });
    }
    if (err.code === 'insufficient_stock') {
      return res.status(409).json({ error: 'insufficient_stock', details: err.details });
    }
    if (err.code === 'material_not_found' || err.code === 'target_not_found') {
      return res.status(404).json({ error: err.code });
    }
    throw err;
  }
});

router.get('/:id', authenticate, async (req, res) => {
  const workOrder = await WorkOrder.findById(req.params.id);
  if (!workOrder) {
    return res.status(404).json({ error: 'not_found' });
  }
  res.json({ workOrder: toPublicWorkOrder(workOrder) });
});

export default router;
