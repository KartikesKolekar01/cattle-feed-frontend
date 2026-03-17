import api from './api';

export const analyticsAPI = {
  // Get feed consumption trends
  getFeedConsumption: (period = 'weekly', startDate = null, endDate = null) => {
    let url = '/api/analytics/feed-consumption?period=' + period;
    if (startDate) url += `&startDate=${startDate}`;
    if (endDate) url += `&endDate=${endDate}`;
    return api.get(url);
  },

  // Get expense trends
  getExpenseTrends: (months = 6) => 
    api.get(`/api/analytics/expense-trends?months=${months}`),

  // Get health distribution
  getHealthDistribution: () => 
    api.get('/api/analytics/health-distribution'),

  // Get feed stock status
  getFeedStockStatus: () => 
    api.get('/api/analytics/feed-stock-status'),

  // Get top consumed feeds
  getTopConsumedFeeds: (limit = 5) => 
    api.get(`/api/analytics/top-consumed-feeds?limit=${limit}`),

  // Get daily consumption for a feed
  getDailyConsumption: (feedId, days = 7) => 
    api.get(`/api/analytics/daily-consumption/${feedId}?days=${days}`),

  // Get all analytics summary
  getSummary: () => 
    api.get('/api/analytics/summary'),
};