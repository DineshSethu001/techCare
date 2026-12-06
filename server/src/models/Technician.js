import mongoose from 'mongoose';

const technicianSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{10}$/, 'Phone must be 10 digits'],
    },
    skills: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      default: [],
      validate: [(v) => v.length <= 30, 'Too many skills'],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

technicianSchema.index({ isActive: 1, name: 1 });

export const Technician = mongoose.model('Technician', technicianSchema);
