import mongoose from 'mongoose';

const ARTICLE_TYPES = ['Raw', 'Finished', 'SemiFinished', 'Scrap'];
const ARTICLE_UNITS = ['MT', 'KG', 'LM', 'SQM', 'PCS'];

const articleSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    type: { type: String, enum: ARTICLE_TYPES, required: true },
    unitOfMeasure: { type: String, enum: ARTICLE_UNITS, required: true, default: 'PCS' },
    quantityOnHand: { type: Number, required: true, default: 0, min: 0 },
    minStock: { type: Number, required: true, default: 0, min: 0 },
    averageUnitCost: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

export function toPublicArticle(doc) {
  if (!doc) return null;
  const article = doc.toObject ? doc.toObject() : doc;
  return {
    id: article._id?.toString() ?? article.id,
    sku: article.sku,
    name: article.name,
    description: article.description ?? '',
    type: article.type,
    unitOfMeasure: article.unitOfMeasure ?? 'PCS',
    quantityOnHand: article.quantityOnHand,
    minStock: article.minStock ?? 0,
    averageUnitCost: article.averageUnitCost,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
}

export { ARTICLE_TYPES, ARTICLE_UNITS };
export default mongoose.model('Article', articleSchema);
