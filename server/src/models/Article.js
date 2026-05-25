import mongoose from 'mongoose';

const ARTICLE_TYPES = ['Raw', 'Finished', 'SemiFinished', 'Scrap'];

const articleSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ARTICLE_TYPES, required: true },
    quantityOnHand: { type: Number, required: true, default: 0, min: 0 },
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
    type: article.type,
    quantityOnHand: article.quantityOnHand,
    averageUnitCost: article.averageUnitCost,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
}

export { ARTICLE_TYPES };
export default mongoose.model('Article', articleSchema);
