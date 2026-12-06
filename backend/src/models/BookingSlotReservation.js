import mongoose from 'mongoose';

/**
 * Concurrency-safe unique slot reservation per worker, date, and timeSlot.
 * Prevents two overlapping bookings from being accepted/confirmed simultaneously.
 */
const bookingSlotReservationSchema = new mongoose.Schema(
  {
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    scheduledDate: {
      type: String,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

bookingSlotReservationSchema.index(
  { worker: 1, scheduledDate: 1, timeSlot: 1 },
  { unique: true }
);

export const BookingSlotReservation = mongoose.model(
  'BookingSlotReservation',
  bookingSlotReservationSchema
);
