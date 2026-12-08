import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/productModel.js';

dotenv.config();

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

async function checkStock() {
    try {
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');

        const totalProducts = await Product.countDocuments();
        console.log(`Total products in DB: ${totalProducts}`);

        const productsWithStock = await Product.find({
            $or: [
                { countInStock: { $gt: 0 } },
                { 'variants.countInStock': { $gt: 0 } }
            ]
        }).select('name sku countInStock variants');

        console.log(`Products currently having countInStock > 0 or variant countInStock > 0: ${productsWithStock.length}`);
        if (productsWithStock.length > 0) {
            console.log('Sample products with stock > 0:');
            productsWithStock.slice(0, 5).forEach(p => {
                const variantStocks = (p.variants || []).map(v => `${v.sku || v.size}: ${v.countInStock}`).join(', ');
                console.log(` - [${p.sku}] ${p.name}: countInStock=${p.countInStock}, variants=[${variantStocks}]`);
            });
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
}

checkStock();
