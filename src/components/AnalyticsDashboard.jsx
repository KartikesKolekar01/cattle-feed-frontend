import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { analyticsAPI } from '../services/analyticsAPI';

const AnalyticsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedData, setFeedData] = useState({ labels: [], data: [] });
  const [expenseData, setExpenseData] = useState({ labels: [], expenses: [], quantities: [] });
  const [healthData, setHealthData] = useState({ labels: [], data: [] });
  const [stockData, setStockData] = useState({ labels: [], data: [] });
  const [topFeeds, setTopFeeds] = useState([]);
  const [period, setPeriod] = useState('weekly');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

  useEffect(() => {
    fetchAllAnalytics();
  }, [period]);

  const fetchAllAnalytics = async () => {
    try {
      setLoading(true);
      
      const [feedRes, expenseRes, healthRes, stockRes, topFeedsRes] = await Promise.all([
        analyticsAPI.getFeedConsumption(period),
        analyticsAPI.getExpenseTrends(6),
        analyticsAPI.getHealthDistribution(),
        analyticsAPI.getFeedStockStatus(),
        analyticsAPI.getTopConsumedFeeds(5)
      ]);

      // Format feed consumption data for charts
      const formattedFeedData = feedRes.data.labels.map((label, index) => ({
        name: label,
        consumption: feedRes.data.data[index]
      }));

      // Format expense data
      const formattedExpenseData = expenseRes.data.labels.map((label, index) => ({
        name: label,
        expense: expenseRes.data.expenses[index],
        quantity: expenseRes.data.quantities[index]
      }));

      // Format health data for pie chart
      const formattedHealthData = healthRes.data.labels.map((label, index) => ({
        name: label,
        value: healthRes.data.data[index]
      }));

      // Format stock data
      const formattedStockData = stockRes.data.labels.map((label, index) => ({
        name: label,
        value: stockRes.data.data[index]
      }));

      setFeedData({ 
        labels: feedRes.data.labels, 
        data: feedRes.data.data,
        chartData: formattedFeedData,
        total: feedRes.data.total,
        average: feedRes.data.average
      });

      setExpenseData({
        labels: expenseRes.data.labels,
        expenses: expenseRes.data.expenses,
        quantities: expenseRes.data.quantities,
        chartData: formattedExpenseData,
        totalExpense: expenseRes.data.totalExpense,
        averageExpense: expenseRes.data.averageExpense
      });

      setHealthData({
        labels: healthRes.data.labels,
        data: healthRes.data.data,
        chartData: formattedHealthData,
        total: healthRes.data.total,
        percentages: healthRes.data.percentages
      });

      setStockData({
        labels: stockRes.data.labels,
        data: stockRes.data.data,
        chartData: formattedStockData,
        total: stockRes.data.total
      });

      setTopFeeds(topFeedsRes.data);
      setError('');

    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>📊 Farm Analytics</h2>
        <div className="btn-group">
          <button 
            className={`btn ${period === 'weekly' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setPeriod('weekly')}
          >
            Weekly
          </button>
          <button 
            className={`btn ${period === 'monthly' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setPeriod('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-3 col-sm-6">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h6>Total Feed Consumed</h6>
              <h3>{feedData.total?.toFixed(1)} kg</h3>
              <small>Avg: {feedData.average?.toFixed(1)} kg/{period === 'weekly' ? 'week' : 'month'}</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h6>Total Expense</h6>
              <h3>₹{expenseData.totalExpense?.toFixed(2)}</h3>
              <small>Avg: ₹{expenseData.averageExpense?.toFixed(2)}/month</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h6>Total Cattle</h6>
              <h3>{healthData.total}</h3>
              <small>Across {healthData.labels?.length || 0} health categories</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <h6>Feed Types</h6>
              <h3>{stockData.total}</h3>
              <small>{stockData.data?.[1] || 0} low stock items</small>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="row g-4 mb-4">
        {/* Feed Consumption Chart */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">📈 Feed Consumption Trend</h5>
            </div>
            <div className="card-body" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={feedData.chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="consumption" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Health Distribution Pie Chart */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">🐄 Health Distribution</h5>
            </div>
            <div className="card-body" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthData.chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {healthData.chartData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="row g-4 mb-4">
        {/* Expense Trend Bar Chart */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-warning text-white">
              <h5 className="mb-0">💰 Monthly Expenses</h5>
            </div>
            <div className="card-body" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseData.chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="expense" fill="#8884d8" name="Expense (₹)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Stock Status Pie Chart */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">📦 Feed Stock Status</h5>
            </div>
            <div className="card-body" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockData.chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stockData.chartData?.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === 0 ? '#00C49F' : index === 1 ? '#FFBB28' : '#FF8042'} 
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Top Consumed Feeds Table */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header bg-secondary text-white">
              <h5 className="mb-0">🏆 Top Consumed Feeds</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Feed Name</th>
                      <th>Total Quantity (kg)</th>
                      <th>Price/Unit (₹)</th>
                      <th>Total Value (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topFeeds.map((feed, index) => (
                      <tr key={feed.feedId}>
                        <td>{index + 1}</td>
                        <td><strong>{feed.feedName}</strong></td>
                        <td>{feed.totalQuantity.toFixed(1)} kg</td>
                        <td>₹{feed.pricePerUnit}</td>
                        <td>₹{feed.totalValue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;