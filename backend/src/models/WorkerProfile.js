import mongoose from 'mongoose';
import { VERIFICATION_STATUSES } from '../constants/userRoles.js';

const geoPointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number],
      default: [0, 0],
      validate: {
        validator(coords) {
          return (
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90
          );
        },
        message: 'Location coordinates must be [longitude, latitude]',
      },
    },
  },
  { _id: false }
);

const workerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    profession: {
      type: String,
      trim: true,
      default: 'Service Professional',
      maxlength: 100,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    experienceYears: {
      type: Number,
      min: 0,
      max: 70,
      default: 0,
    },
    startingPrice: {
      type: Number,
      min: 0,
      default: 40,
    },
    pricingType: {
      type: String,
      enum: ['starting', 'fixed'],
      default: 'starting',
    },
    serviceAreas: [
      {
        type: String,
        trim: true,
      },
    ],
    locationLabel: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: geoPointSchema,
      default: () => ({ type: 'Point', coordinates: [0, 0] }),
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUSES),
      default: VERIFICATION_STATUSES.PENDING,
    },
    documents: [
      {
        name: { type: String, trim: true, required: true },
        documentType: { type: String, trim: true, default: 'credential' },
        status: { type: String, trim: true, default: 'pending' },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    portfolio: [
      {
        title: { type: String, trim: true, required: true },
        caption: { type: String, trim: true, default: '' },
        imageUrl: { type: String, trim: true, default: '' },
      },
    ],
    verificationHistory: [
      {
        action: { type: String, required: true },
        note: { type: String, default: '' },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reviewedAt: { type: Date, default: Date.now },
      },
    ],
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reviewsCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    completedJobs: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

workerProfileSchema.index({ location: '2dsphere' });
workerProfileSchema.index({
  verificationStatus: 1,
  isAvailable: 1,
  rating: -1,
  startingPrice: 1,
});
workerProfileSchema.index({ categories: 1 });
workerProfileSchema.index({ skills: 1 });

export const WorkerProfile = mongoose.model(
  'WorkerProfile',
  workerProfileSchema
);
