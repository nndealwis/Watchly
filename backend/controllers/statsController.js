import * as statsService from '../services/statsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const stats = await statsService.getDashboardStats();
  return sendSuccess(res, 200, 'Dashboard statistics retrieved successfully', stats);
});

export const getViewingStats = asyncHandler(async (_req, res) => {
  const stats = await statsService.getViewingStats();
  return sendSuccess(res, 200, 'Viewing statistics retrieved successfully', stats);
});
