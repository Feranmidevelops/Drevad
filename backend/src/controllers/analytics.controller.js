import * as analyticsService from '../services/analytics.service.js';

export async function getDashboard(req, res, next) {
  try {
    const stats = await analyticsService.getDashboardStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}
