import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import WebsiteSetting from '../models/WebsiteSetting.js';
import Banner from '../models/Banner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const categoriesData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'categories.json'), 'utf-8')
);
const productsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'products.json'), 'utf-8')
);

const importData = async () => {
  await connectDB();

  console.log('Upserting verified categories...');
  const slugToId = new Map();
  for (const cat of categoriesData) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true, runValidators: true }
    );
    slugToId.set(doc.slug, doc._id);
  }

  console.log(`Upserting ${productsData.length} verified PDF catalogue products...`);
  let inserted = 0;
  for (const item of productsData) {
    const categoryId = slugToId.get(item.categorySlug);
    if (!categoryId) {
      console.warn(`Skipping product "${item.name}" — unknown categorySlug: ${item.categorySlug}`);
      continue;
    }

    const { categorySlug, ...rest } = item;
    await Product.findOneAndUpdate(
      { slug: item.slug },
      { $set: { ...rest, category: categoryId } },
      { upsert: true, new: true, runValidators: true }
    );
    inserted += 1;
  }

  console.log('Ensuring default website settings...');
  await WebsiteSetting.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true }
  );

  const heroExists = await Banner.countDocuments({ placement: 'hero' });
  if (heroExists === 0) {
    await Banner.create({
      title: 'Gifting That Creates Lasting Impressions.',
      subtitle:
        'Thoughtfully curated hampers, beautifully personalised gifts, and unforgettable gifting experiences for every occasion.',
      image: '/images/hero/hero-luxury-hampers.png',
      ctaLabel: 'Explore Our Collection',
      ctaLink: '/products',
      placement: 'hero',
      displayOrder: 1,
      isActive: true,
    });
  }

  console.log(`Seed complete: ${categoriesData.length} categories, ${inserted} products synced.`);
  process.exit(0);
};

const destroyData = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Category.deleteMany({});
  await Banner.deleteMany({});
  console.log('Cleared seeded Products, Categories, and Banners.');
  process.exit(0);
};

const run = process.argv.includes('--destroy') ? destroyData : importData;
run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
