import mongoose from 'mongoose';

const { Schema } = mongoose;

const reviewSchema = new Schema(
  {
    request: { type: Schema.Types.ObjectId, ref: 'ServiceRequest', required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000 },
    approved: { type: Boolean, default: false },
    // Development sample data (npm run seed:samples). Never served in production.
    isSample: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

reviewSchema.index({ approved: 1, createdAt: -1 });

export const Review = mongoose.model('Review', reviewSchema);
