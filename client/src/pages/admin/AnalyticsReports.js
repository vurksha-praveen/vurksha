import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  TrendingDown,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Users,
  ShoppingCart,
  IndianRupee,
  Package,
  Eye,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AnalyticsReports = () => {
  const [dateRange, setDateRange] = useState('last-30-days');
  const [reportType, setReportType] = useState('overview');
  const [analytics, setAnalytics] = useState({});

  const dateRanges = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last-7-days', label: 'Last 7 Days' },
    { value: 'last-30-days', label: 'Last 30 Days' },
    { value: 'last-90-days', label: 'Last 90 Days' },
    { value: 'this-month', label: 'This Month' },
    { value: 'last-month', label: 'Last Month' },
    { value: 'this-year', label: 'This Year' }
  ];

  const reportTypes = [
    { value: 'overview', label: 'Overview' },
    { value: 'sales', label: 'Sales Report' },
    { value: 'products', label: 'Product Performance' },
    { value: 'customers', label: 'Customer Analytics' },
    { value: 'inventory', label: 'Inventory Report' },
    { value: 'financial', label: 'Financial Report' }
  ];

  useEffect(() => {
    loadAnalytics();
  }, [dateRange, reportType]);

  const loadAnalytics = () => {
    // Sample analytics data
    const sampleAnalytics = {
      overview: {
        totalRevenue: 245000,
        revenueGrowth: 12.5,
        totalOrders: 1847,
        ordersGrowth: 8.3,
        totalCustomers: 892,
        customersGrowth: 15.2,
        averageOrderValue: 132.7,
        aovGrowth: 4.1,
        topProducts: [
          { name: 'Organic Tomatoes', sales: 45, revenue: 1575 },
          { name: 'Fresh Bananas', sales: 38, revenue: 1900 },
          { name: 'Spinach', sales: 32, revenue: 1280 },
          { name: 'Carrots', sales: 29, revenue: 1160 },
          { name: 'Apples', sales: 25, revenue: 3000 }
        ],
        topCategories: [
          { name: 'Vegetables', percentage: 45, revenue: 110250 },
          { name: 'Fruits', percentage: 35, revenue: 85750 },
          { name: 'Dairy', percentage: 15, revenue: 36750 },
          { name: 'Combos', percentage: 5, revenue: 12250 }
        ],
        salesTrend: [
          { date: '2025-10-25', sales: 8500 },
          { date: '2025-10-26', sales: 9200 },
          { date: '2025-10-27', sales: 7800 },
          { date: '2025-10-28', sales: 10500 },
          { date: '2025-10-29', sales: 11200 },
          { date: '2025-10-30', sales: 9800 },
          { date: '2025-10-31', sales: 12300 },
          { date: '2025-11-01', sales: 13500 },
          { date: '2025-11-02', sales: 14200 }
        ]
      }
    };
    setAnalytics(sampleAnalytics);
  };

  const MetricCard = ({ title, value, growth, icon: Icon, color, prefix = '', suffix = '' }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}{suffix}
          </p>
          {growth !== undefined && (
            <div className="flex items-center mt-2">
              {growth > 0 ? (
                <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(growth)}% vs last period
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const ChartPlaceholder = ({ title, type, height = "h-64" }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
          View Details
        </button>
      </div>
      <div className={`${height} bg-gray-50 rounded-lg flex items-center justify-center`}>
        <div className="text-center">
          {type === 'bar' && <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />}
          {type === 'pie' && <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />}
          {type === 'line' && <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />}
          <p className="text-gray-500">{title} chart will be displayed here</p>
        </div>
      </div>
    </div>
  );

  const OverviewReport = () => {
    const data = analytics.overview;
    if (!data) return null;

    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Revenue"
            value={data.totalRevenue}
            growth={data.revenueGrowth}
            icon={IndianRupee}
            color="bg-green-500"
            prefix="₹"
          />
          <MetricCard
            title="Total Orders"
            value={data.totalOrders}
            growth={data.ordersGrowth}
            icon={ShoppingCart}
            color="bg-blue-500"
          />
          <MetricCard
            title="Total Customers"
            value={data.totalCustomers}
            growth={data.customersGrowth}
            icon={Users}
            color="bg-purple-500"
          />
          <MetricCard
            title="Avg Order Value"
            value={data.averageOrderValue}
            growth={data.aovGrowth}
            icon={TrendingUp}
            color="bg-orange-500"
            prefix="₹"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartPlaceholder title="Sales Trend" type="line" />
          <ChartPlaceholder title="Category Performance" type="pie" />
        </div>

        {/* Top Products & Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
            <div className="space-y-3">
              {data.topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-medium text-sm">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.sales} units sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{product.revenue.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Performance</h3>
            <div className="space-y-3">
              {data.topCategories.map((category, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm text-gray-600">{category.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Revenue: ₹{category.revenue.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const exportReport = () => {
    // Simulate report export
    toast.success('Report exported successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600">Track performance and generate insights</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportReport}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>Export Report</span>
          </button>
          <button
            onClick={loadAnalytics}
            className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {reportTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {dateRanges.map(range => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report Content */}
      {reportType === 'overview' && <OverviewReport />}
      
      {reportType !== 'overview' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {reportTypes.find(t => t.value === reportType)?.label} Report
          </h3>
          <p className="text-gray-600">
            Detailed {reportTypes.find(t => t.value === reportType)?.label.toLowerCase()} analytics will be displayed here.
          </p>
          <button className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            Generate Report
          </button>
        </div>
      )}
    </div>
  );
};

export default AnalyticsReports;
