import mongoose from 'mongoose';

const componentSchema = new mongoose.Schema(
  {
    articleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    quantity: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const stepSchema = new mongoose.Schema(
  {
    stepName: { type: String, required: true, trim: true },
    estimatedTimeHours: { type: Number, required: true, min: 0 },
    sequenceOrder: { type: Number, required: true, min: 1 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    finishedArticleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', default: null },
    outputQuantity: { type: Number, required: true, min: 0 },
    outputUnitOfMeasure: { type: String, required: true, enum: ['MT', 'KG', 'LM', 'SQM', 'PCS'], default: 'PCS' },
    outputMinStock: { type: Number, required: true, min: 0, default: 0 },
    components: { type: [componentSchema], default: [] },
    steps: { type: [stepSchema], default: [] },
  },
  { timestamps: true }
);

export function toPublicProduct(doc) {
  if (!doc) return null;
  const product = doc.toObject ? doc.toObject() : doc;
  return {
    id: product._id?.toString() ?? product.id,
    title: product.title,
    description: product.description ?? '',
    finishedArticleId: product.finishedArticleId?.toString?.() ?? product.finishedArticleId ?? null,
    outputQuantity: product.outputQuantity ?? 1,
    outputUnitOfMeasure: product.outputUnitOfMeasure ?? 'PCS',
    outputMinStock: product.outputMinStock ?? 0,
    components: (product.components ?? []).map((c) => ({
      id: c._id?.toString(),
      articleId: c.articleId?.toString?.() ?? c.articleId,
      quantity: c.quantity,
    })),
    steps: (product.steps ?? []).map((s) => ({
      id: s._id?.toString(),
      stepName: s.stepName,
      estimatedTimeHours: s.estimatedTimeHours,
      sequenceOrder: s.sequenceOrder,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export default mongoose.model('Product', productSchema);
