import mongoose from 'mongoose';
import Article from '../models/Article.js';
import WorkOrder from '../models/WorkOrder.js';

export function computeEstimatedDeliveryDate(createdAt, routing) {
  const totalHours = (routing ?? []).reduce((sum, step) => sum + (step.durationHours ?? 0), 0);
  return new Date(createdAt.getTime() + totalHours * 60 * 60 * 1000);
}

export function computeMaterialYieldPercent(actualProduced, totalConsumed) {
  if (totalConsumed <= 0) return null;
  return (actualProduced / totalConsumed) * 100;
}

export function computeTotalMaterialCost(materialsWithCost) {
  return materialsWithCost.reduce(
    (sum, { quantityConsumed, averageUnitCost }) => sum + quantityConsumed * averageUnitCost,
    0
  );
}

export function computeNewUnitCost(totalMaterialCost, actualProduced) {
  if (actualProduced <= 0) return null;
  return totalMaterialCost / actualProduced;
}

export function computeWeightedAverageUnitCost(existingQty, existingCost, producedQty, newUnitCost) {
  const totalQty = existingQty + producedQty;
  if (totalQty <= 0) return newUnitCost ?? 0;
  if (existingQty <= 0) return newUnitCost ?? 0;
  return (existingQty * existingCost + producedQty * newUnitCost) / totalQty;
}

export async function validateSufficientStock(workOrder, session) {
  const articleIds = workOrder.materials.map((m) => m.articleId);
  const articles = await Article.find({ _id: { $in: articleIds } }).session(session);
  const byId = new Map(articles.map((a) => [a._id.toString(), a]));
  const shortages = [];

  for (const material of workOrder.materials) {
    const article = byId.get(material.articleId.toString());
    if (!article) {
      shortages.push({ articleId: material.articleId.toString(), reason: 'not_found' });
      continue;
    }
    if (article.quantityOnHand < material.quantityConsumed) {
      shortages.push({
        articleId: article._id.toString(),
        sku: article.sku,
        required: material.quantityConsumed,
        available: article.quantityOnHand,
      });
    }
  }

  return shortages;
}

function resolveConsumedQuantity(material, actualOverrides) {
  if (actualOverrides && material._id) {
    const override = actualOverrides.get(material._id.toString());
    if (override !== undefined) return override;
  }
  if (material.actualQuantityConsumed != null) return material.actualQuantityConsumed;
  return material.quantityConsumed;
}

export async function completeWorkOrder(workOrderId, { actualProducedQuantity, materialConsumptions }) {
  if (!actualProducedQuantity || actualProducedQuantity <= 0) {
    const err = new Error('invalid_quantity');
    err.code = 'invalid_quantity';
    throw err;
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const workOrder = await WorkOrder.findById(workOrderId).session(session);
    if (!workOrder) {
      const err = new Error('not_found');
      err.code = 'not_found';
      throw err;
    }
    if (workOrder.status !== 'In_Progress') {
      const err = new Error('invalid_status');
      err.code = 'invalid_status';
      throw err;
    }

    const overrideMap = new Map();
    if (Array.isArray(materialConsumptions)) {
      for (const entry of materialConsumptions) {
        if (entry.materialId != null && entry.quantityConsumed != null) {
          overrideMap.set(String(entry.materialId), Number(entry.quantityConsumed));
        }
      }
    }

    const materialIds = workOrder.materials.map((m) => m.articleId);
    const rawArticles = await Article.find({ _id: { $in: materialIds } }).session(session);
    const rawById = new Map(rawArticles.map((a) => [a._id.toString(), a]));

    const materialsWithCost = [];
    for (const material of workOrder.materials) {
      const consumed = resolveConsumedQuantity(material, overrideMap);
      if (consumed < 0) {
        const err = new Error('validation_error');
        err.code = 'validation_error';
        throw err;
      }

      const article = rawById.get(material.articleId.toString());
      if (!article) {
        const err = new Error('material_not_found');
        err.code = 'material_not_found';
        throw err;
      }
      if (article.quantityOnHand < consumed) {
        const err = new Error('insufficient_stock');
        err.code = 'insufficient_stock';
        err.details = {
          articleId: article._id.toString(),
          sku: article.sku,
          required: consumed,
          available: article.quantityOnHand,
        };
        throw err;
      }

      material.actualQuantityConsumed = consumed;
      materialsWithCost.push({
        articleId: article._id,
        quantityConsumed: consumed,
        averageUnitCost: article.averageUnitCost,
      });
    }

    const totalConsumed = materialsWithCost.reduce((sum, m) => sum + m.quantityConsumed, 0);
    const materialYieldPercent = computeMaterialYieldPercent(actualProducedQuantity, totalConsumed);
    const totalMaterialCost = computeTotalMaterialCost(materialsWithCost);
    const newUnitCost = computeNewUnitCost(totalMaterialCost, actualProducedQuantity);

    if (newUnitCost == null) {
      const err = new Error('division_by_zero');
      err.code = 'division_by_zero';
      throw err;
    }

    for (const { articleId, quantityConsumed } of materialsWithCost) {
      await Article.findByIdAndUpdate(
        articleId,
        { $inc: { quantityOnHand: -quantityConsumed } },
        { session }
      );
    }

    const targetArticle = await Article.findById(workOrder.targetArticleId).session(session);
    if (!targetArticle) {
      const err = new Error('target_not_found');
      err.code = 'target_not_found';
      throw err;
    }

    const weightedCost = computeWeightedAverageUnitCost(
      targetArticle.quantityOnHand,
      targetArticle.averageUnitCost,
      actualProducedQuantity,
      newUnitCost
    );

    await Article.findByIdAndUpdate(
      workOrder.targetArticleId,
      {
        $inc: { quantityOnHand: actualProducedQuantity },
        averageUnitCost: weightedCost,
      },
      { session }
    );

    workOrder.actualProducedQuantity = actualProducedQuantity;
    workOrder.totalMaterialCost = totalMaterialCost;
    workOrder.materialYieldPercent = materialYieldPercent;
    workOrder.status = 'Completed';
    workOrder.completedAt = new Date();
    await workOrder.save({ session });

    await session.commitTransaction();
    return workOrder;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}
