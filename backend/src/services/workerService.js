import { WorkerProfile } from '../models/WorkerProfile.js';
import { Category } from '../models/Category.js';
import { User } from '../models/User.js';
import {
  ACCOUNT_STATUSES,
  VERIFICATION_STATUSES,
} from '../constants/userRoles.js';
import { ApiError } from '../utils/ApiError.js';

const SORT_MAP = {
  rating: { rating: -1, reviewsCount: -1 },
  price_asc: { startingPrice: 1, rating: -1 },
  price_desc: { startingPrice: -1, rating: -1 },
  experience: { experienceYears: -1, rating: -1 },
  completed: { completedJobs: -1, rating: -1 },
};

/**
 * Searches verified, active workers with filtering, geo-radius support, sorting, and pagination.
 */
export async function searchVerifiedWorkers(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const activeUsers = await User.find({
    accountStatus: ACCOUNT_STATUSES.ACTIVE,
  }).select('_id');
  const activeUserIds = activeUsers.map((u) => u._id);

  const filter = {
    verificationStatus: VERIFICATION_STATUSES.VERIFIED,
    user: { $in: activeUserIds },
  };

  if (query.category) {
    filter.categories = query.category;
  }

  if (query.skills) {
    const skillList = String(query.skills)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length > 0) {
      filter.skills = { $in: skillList.map((s) => new RegExp(s, 'i')) };
    }
  }

  if (query.location) {
    const locRegex = new RegExp(String(query.location).trim(), 'i');
    filter.$or = [{ locationLabel: locRegex }, { serviceAreas: locRegex }];
  }

  if (query.lat !== undefined && query.lng !== undefined) {
    const lat = Number(query.lat);
    const lng = Number(query.lng);
    const radiusKm = Math.max(1, Number(query.radiusKm) || 25);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      filter.location = {
        $geoWithin: {
          $centerSphere: [[lng, lat], radiusKm / 6378.1],
        },
      };
    }
  }

  if (query.minRating !== undefined) {
    filter.rating = { $gte: Number(query.minRating) || 0 };
  }

  if (query.minExperience !== undefined) {
    filter.experienceYears = { $gte: Number(query.minExperience) || 0 };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.startingPrice = {};
    if (query.minPrice !== undefined) {
      filter.startingPrice.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      filter.startingPrice.$lte = Number(query.maxPrice);
    }
  }

  if (query.available !== undefined) {
    filter.isAvailable =
      query.available === true || query.available === 'true';
  }

  if (query.search) {
    const regex = new RegExp(String(query.search).trim(), 'i');
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ profession: regex }, { bio: regex }, { skills: regex }],
    });
  }

  const sort = SORT_MAP[query.sortBy] || SORT_MAP.rating;

  const [items, total] = await Promise.all([
    WorkerProfile.find(filter)
      .populate('user', 'name email phone avatarUrl accountStatus')
      .populate('categories', 'name slug iconKey')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    WorkerProfile.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getVerifiedWorkerById(identifier) {
  const profile = await WorkerProfile.findOne({
    $or: [{ _id: identifier }, { user: identifier }],
    verificationStatus: VERIFICATION_STATUSES.VERIFIED,
  })
    .populate('user', 'name avatarUrl accountStatus')
    .populate('categories', 'name slug iconKey');

  if (!profile || profile.user?.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
    throw new ApiError(404, 'Verified worker profile not found');
  }

  return profile;
}

export async function getOwnWorkerProfile(userId) {
  const profile = await WorkerProfile.findOne({ user: userId })
    .populate('user', 'name email phone avatarUrl accountStatus')
    .populate('categories', 'name slug iconKey');

  if (!profile) {
    throw new ApiError(404, 'Worker profile not found');
  }

  return profile;
}

export async function updateOwnWorkerProfile(userId, payload) {
  if (payload.categories?.length) {
    const count = await Category.countDocuments({
      _id: { $in: payload.categories },
    });
    if (count !== payload.categories.length) {
      throw new ApiError(400, 'One or more category references do not exist');
    }
  }

  if (payload.name || payload.phone) {
    const userUpdates = {};
    if (payload.name) userUpdates.name = payload.name;
    if (payload.phone) userUpdates.phone = payload.phone;
    await User.findByIdAndUpdate(userId, userUpdates, { runValidators: true });
  }

  const profileUpdates = {};
  const allowedFields = [
    'profession',
    'bio',
    'categories',
    'skills',
    'experienceYears',
    'startingPrice',
    'pricingType',
    'serviceAreas',
    'locationLabel',
    'portfolio',
  ];

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      profileUpdates[field] = payload[field];
    }
  }

  if (payload.coordinates) {
    profileUpdates.location = {
      type: 'Point',
      coordinates: payload.coordinates,
    };
  }

  const updated = await WorkerProfile.findOneAndUpdate(
    { user: userId },
    { $set: profileUpdates },
    { new: true, runValidators: true }
  )
    .populate('user', 'name email phone avatarUrl accountStatus')
    .populate('categories', 'name slug iconKey');

  if (!updated) {
    throw new ApiError(404, 'Worker profile not found');
  }

  return updated;
}

export async function setWorkerAvailability(userId, isAvailable) {
  const updated = await WorkerProfile.findOneAndUpdate(
    { user: userId },
    { $set: { isAvailable } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Worker profile not found');
  }

  return updated;
}
