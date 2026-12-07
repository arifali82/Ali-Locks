import mongoose from 'mongoose';

const StockSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    person: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    unit: { type: String, enum: ['set', 'pcs', 'dozen'], default: 'set' },
    given: { type: Number, required: true, min: 1 },
    remaining: { type: Number, default: null },
    price: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

StockSchema.index({ person: 1, name: 1 });
StockSchema.index({ createdAt: -1 });

StockSchema.virtual('sold').get(function () {
  if (this.remaining === null || this.remaining === undefined) return 0;
  return Math.max(0, this.given - this.remaining);
});

StockSchema.set('toJSON', { virtuals: true });

export default mongoose.models.Stock ||
  mongoose.model('Stock', StockSchema);