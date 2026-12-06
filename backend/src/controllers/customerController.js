import { User } from '../models/User.js';
import { Address } from '../models/Address.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCustomerProfile = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(
      new ApiResponse(200, req.user.toJSON(), 'Customer profile fetched')
    );
});

export const updateCustomerProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.avatarUrl !== undefined) updates.avatarUrl = req.body.avatarUrl;

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(404, 'Customer account not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, updated.toJSON(), 'Customer profile updated'));
});

export const createAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany(
      { user: req.user._id, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  const addressPayload = {
    user: req.user._id,
    label: req.body.label,
    street: req.body.street,
    area: req.body.area,
    city: req.body.city || '',
    postalCode: req.body.postalCode || '',
    isDefault: Boolean(req.body.isDefault),
  };

  if (req.body.coordinates) {
    addressPayload.location = {
      type: 'Point',
      coordinates: req.body.coordinates,
    };
  }

  const address = await Address.create(addressPayload);
  res
    .status(201)
    .json(new ApiResponse(201, address, 'Address created successfully'));
});

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });

  res
    .status(200)
    .json(new ApiResponse(200, addresses, 'Customer addresses fetched'));
});

export const updateAddress = asyncHandler(async (req, res) => {
  const existing = await Address.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!existing) {
    throw new ApiError(404, 'Address not found');
  }

  if (req.body.isDefault) {
    await Address.updateMany(
      { user: req.user._id, _id: { $ne: existing._id } },
      { $set: { isDefault: false } }
    );
  }

  const updates = {
    label: req.body.label,
    street: req.body.street,
    area: req.body.area,
    city: req.body.city ?? existing.city,
    postalCode: req.body.postalCode ?? existing.postalCode,
    isDefault: req.body.isDefault ?? existing.isDefault,
  };

  if (req.body.coordinates) {
    updates.location = { type: 'Point', coordinates: req.body.coordinates };
  }

  const updated = await Address.findByIdAndUpdate(existing._id, updates, {
    new: true,
    runValidators: true,
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Address updated successfully'));
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const deleted = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Address not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, null, 'Address deleted successfully'));
});
