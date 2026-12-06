import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: {
      type: String,
      required: [true, 'Address label is required'],
      trim: true,
      maxlength: 50,
    },
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
      maxlength: 250,
    },
    area: {
      type: String,
      required: [true, 'Service area is required'],
      trim: true,
      maxlength: 100,
    },
    city: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    postalCode: {
      type: String,
      trim: true,
      default: '',
      maxlength: 20,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Address = mongoose.model('Address', addressSchema);
