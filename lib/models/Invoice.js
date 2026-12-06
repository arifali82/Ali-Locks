import mongoose from 'mongoose';

const InvoiceItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    unit: { type: String, enum: ['set', 'pcs', 'dozen'], default: 'set' },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const InvoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    date: { type: Date, default: Date.now },
    customer: {
      name: { type: String, default: 'Walk-in Customer' },
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Card', 'Credit'],
      default: 'Cash',
    },
    items: [InvoiceItemSchema],
    total: { type: Number, required: true },
    totalQty: { type: Number, required: true },
  },
  { timestamps: true }
);

InvoiceSchema.index({ date: -1 });
InvoiceSchema.index({ invoiceNumber: 1 });

export default mongoose.models.Invoice ||
  mongoose.model('Invoice', InvoiceSchema);