import mongoose from 'mongoose';

const WORK_ORDER_STATUSES = ['Draft', 'In_Progress', 'Completed'];
const ROUTING_STATUSES = ['Pending', 'Complete'];

const materialSchema = new mongoose.Schema(
  {
    articleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    quantityConsumed: { type: Number, required: true, min: 0 },
    actualQuantityConsumed: { type: Number, min: 0, default: null },
  },
  { _id: true }
);

const routingSchema = new mongoose.Schema(
  {
    stepName: { type: String, required: true, trim: true },
    durationHours: { type: Number, required: true, min: 0 },
    sequenceOrder: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ROUTING_STATUSES, default: 'Pending' },
  },
  { _id: true }
);

const workOrderSchema = new mongoose.Schema(
  {
    targetArticleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    expectedQuantity: { type: Number, required: true, min: 0 },
    actualProducedQuantity: { type: Number, min: 0, default: null },
    status: { type: String, enum: WORK_ORDER_STATUSES, default: 'Draft' },
    totalMaterialCost: { type: Number, min: 0, default: null },
    materialYieldPercent: { type: Number, min: 0, default: null },
    estimatedDeliveryDate: { type: Date, default: null },
    materials: { type: [materialSchema], default: [] },
    routing: { type: [routingSchema], default: [] },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export function toPublicWorkOrder(doc) {
  if (!doc) return null;
  const wo = doc.toObject ? doc.toObject() : doc;
  return {
    id: wo._id?.toString() ?? wo.id,
    targetArticleId: wo.targetArticleId?.toString?.() ?? wo.targetArticleId,
    expectedQuantity: wo.expectedQuantity,
    actualProducedQuantity: wo.actualProducedQuantity,
    status: wo.status,
    totalMaterialCost: wo.totalMaterialCost,
    materialYieldPercent: wo.materialYieldPercent,
    estimatedDeliveryDate: wo.estimatedDeliveryDate,
    materials: (wo.materials ?? []).map((m) => ({
      id: m._id?.toString(),
      articleId: m.articleId?.toString?.() ?? m.articleId,
      quantityConsumed: m.quantityConsumed,
      actualQuantityConsumed: m.actualQuantityConsumed,
    })),
    routing: (wo.routing ?? []).map((r) => ({
      id: r._id?.toString(),
      stepName: r.stepName,
      durationHours: r.durationHours,
      sequenceOrder: r.sequenceOrder,
      status: r.status,
    })),
    startedAt: wo.startedAt,
    completedAt: wo.completedAt,
    createdAt: wo.createdAt,
    updatedAt: wo.updatedAt,
  };
}

export { WORK_ORDER_STATUSES, ROUTING_STATUSES };
export default mongoose.model('WorkOrder', workOrderSchema);
