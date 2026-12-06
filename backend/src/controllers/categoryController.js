import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function toSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const listCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.includeInactive !== 'true') {
    filter.isActive = true;
  }
  const categories = await Category.find(filter).sort({ name: 1 });
  res
    .status(200)
    .json(new ApiResponse(200, categories, 'Categories fetched'));
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  res.status(200).json(new ApiResponse(200, category, 'Category fetched'));
});

export const createCategory = asyncHandler(async (req, res) => {
  const slug = toSlug(req.body.name);
  const existing = await Category.findOne({
    $or: [
      { name: new RegExp(`^${req.body.name.trim()}$`, 'i') },
      { slug },
    ],
  });

  if (existing) {
    throw new ApiError(409, 'A category with this name already exists');
  }

  const category = await Category.create({
    ...req.body,
    slug,
  });

  res
    .status(201)
    .json(new ApiResponse(201, category, 'Category created successfully'));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const slug = toSlug(req.body.name);
  const duplicate = await Category.findOne({
    _id: { $ne: req.params.id },
    $or: [
      { name: new RegExp(`^${req.body.name.trim()}$`, 'i') },
      { slug },
    ],
  });

  if (duplicate) {
    throw new ApiError(409, 'Another category with this name already exists');
  }

  const updated = await Category.findByIdAndUpdate(
    req.params.id,
    { ...req.body, slug },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Category not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, updated, 'Category updated successfully'));
});

export const updateCategoryStatus = asyncHandler(async (req, res) => {
  const updated = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Category not found');
  }

  res
    .status(200)
    .json(
      new ApiResponse(200, updated, 'Category status updated successfully')
    );
});
