import dotenv from 'dotenv';
import { connectDB } from '../src/config/db.js';
import Article from '../src/models/Article.js';

dotenv.config();

const ARTICLES = [
  {
    sku: 'RAW-STEEL-001',
    name: 'Steel Sheet 2mm',
    type: 'Raw',
    quantityOnHand: 500,
    averageUnitCost: 12.5,
    unitOfMeasure: 'SQM',
  },
  {
    sku: 'RAW-PAINT-001',
    name: 'Industrial Primer',
    type: 'Raw',
    quantityOnHand: 200,
    averageUnitCost: 8.75,
    unitOfMeasure: 'KG',
  },
  {
    sku: 'RAW-BOLT-001',
    name: 'M8 Hex Bolt',
    type: 'Raw',
    quantityOnHand: 1000,
    averageUnitCost: 0.45,
    unitOfMeasure: 'PCS',
  },
  {
    sku: 'SF-PANEL-001',
    name: 'Painted Panel Assembly',
    type: 'SemiFinished',
    quantityOnHand: 50,
    averageUnitCost: 35.0,
    unitOfMeasure: 'PCS',
  },
  {
    sku: 'FG-CABINET-001',
    name: 'Storage Cabinet Unit',
    type: 'Finished',
    quantityOnHand: 25,
    averageUnitCost: 120.0,
    unitOfMeasure: 'PCS',
  },
  {
    sku: 'SCRAP-METAL-001',
    name: 'Metal Scrap',
    type: 'Scrap',
    quantityOnHand: 100,
    averageUnitCost: 1.2,
    unitOfMeasure: 'KG',
  },
];

async function seedArticles() {
  await connectDB();

  let created = 0;
  for (const data of ARTICLES) {
    const existing = await Article.findOne({ sku: data.sku });
    if (existing) {
      console.log(`  Skipped (exists): ${data.sku}`);
      continue;
    }
    await Article.create(data);
    created += 1;
    console.log(`  Created: ${data.sku} (${data.type})`);
  }

  console.log(`\nDone. ${created} article(s) created, ${ARTICLES.length - created} skipped.`);
  process.exit(0);
}

seedArticles().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
