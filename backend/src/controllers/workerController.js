import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getOwnWorkerProfile,
  getVerifiedWorkerById,
  searchVerifiedWorkers,
  setWorkerAvailability,
  updateOwnWorkerProfile,
} from '../services/workerService.js';

export const listWorkers = asyncHandler(async (req, res) => {
  const { items, meta } = await searchVerifiedWorkers(req.query);
  res
    .status(200)
    .json(new ApiResponse(200, items, 'Verified workers fetched', meta));
});

export const getWorkerById = asyncHandler(async (req, res) => {
  const worker = await getVerifiedWorkerById(req.params.id);
  res
    .status(200)
    .json(new ApiResponse(200, worker, 'Worker profile fetched'));
});

export const getOwnProfile = asyncHandler(async (req, res) => {
  const profile = await getOwnWorkerProfile(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, profile, 'Worker profile fetched'));
});

export const updateOwnProfile = asyncHandler(async (req, res) => {
  const updated = await updateOwnWorkerProfile(req.user._id, req.body);
  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Worker profile updated'));
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const updated = await setWorkerAvailability(
    req.user._id,
    req.body.isAvailable
  );
  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Worker availability updated'));
});
