import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    iconKey: {
      type: String,
      trim: true,
      default: 'Wrench',
    },
    description: {
      type: String,
      required: [true, 'Category description is required'],
      trim: true,
      maxlength: 500,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    popularTags: [
      {
        type: String,
        trim: true,
      },
    ],
    startingPrice: {
      type: Number,
      min: 0,
      default: 40,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, name: 1 });

export const Category = mongoose.model('Category', categorySchema);
