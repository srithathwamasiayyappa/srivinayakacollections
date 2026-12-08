import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/productModel.js';

dotenv.config();

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

async function zeroAllProductStock() {
    try {
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');

        const totalBefore = await Product.countDocuments();
        console.log(`Total products before update: ${totalBefore}`);

        // Update all products:
        // 1. Set product level countInStock to 0
        // 2. Set all variant countInStock to 0 using arrayFilters
        const result = await Product.updateMany(
            {},
            {
                $set: {
                    countInStock: 0,
                    'variants.$[elem].countInStock': 0
                }
            },
            {
                arrayFilters: [{ 'elem.countInStock': { $exists: true } }]
            }
        );

        console.log(`Update result: Matched ${result.matchedCount}, Modified ${result.modifiedCount}`);

        // Verify counts after update
        const totalAfter = await Product.countDocuments();
        console.log(`Total products after update: ${totalAfter}`);

        if (totalBefore !== totalAfter) {
            console.error('CRITICAL WARNING: Product count changed!');
        } else {
            console.log('Product count preserved: NO products were deleted.');
        }

        const remainingNonZero = await Product.countDocuments({
            $or: [
                { countInStock: { $ne: 0 } },
                { 'variants.countInStock': { $ne: 0 } }
            ]
        });

        console.log(`Products with non-zero stock remaining: ${remainingNonZero}`);

    } catch (err) {
        console.error('Error during zeroing stock:', err);
    } finally {
        await mongoose.disconnect();
        console.log('Database disconnected.');
    }
}

zeroAllProductStock();
