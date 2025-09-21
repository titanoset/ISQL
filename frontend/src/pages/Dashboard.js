import React from 'react';
import { useQuery } from 'react-query';
import { 
  Database, 
  Users, 
  Activity, 
  HardDrive,
  TrendingUp,
  Server,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Terminal
} from 'lucide-react';
import { databaseAPI, monitoringAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { safeDisplay, formatNumber, formatDuration } from '../utils/displayHelpers';

const Dashboard = () => {
  const { data: databases, isLoading: databasesLoading } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => res.data.databases),
    { refetchInterval: 30000 }
  );

  const { data: serverMetrics, isLoading: metricsLoading } = useQuery(
    'server-metrics',
    () => monitoringAPI.getServer().then(res => res.data),
    { refetchInterval: 10000 }
  );

  const { data: connections } = useQuery(
    'connections',
    () => monitoringAPI.getConnections().then(res => res.data),
    { refetchInterval: 5000 }
  );

  if (databasesLoading || metricsLoading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const stats = [
    {
      name: 'Total Databases',
      value: databases?.length || 0,
      icon: Database,
      color: 'text-brand-600',
      bgColor: 'bg-brand-100 dark:bg-brand-900/20',
      change: '+2.5%',
      changeType: 'positive'
    },
    {
      name: 'Active Connections',
      value: connections?.active || 0,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      change: '+12.3%',
      changeType: 'positive'
    },
    {
      name: 'Server Uptime',
      value: serverMetrics?.uptime ? formatDuration(serverMetrics.uptime) : 'N/A',
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
      change: '99.9%',
      changeType: 'positive'
    },
    {
      name: 'Memory Usage',
      value: serverMetrics?.memory_usage ? formatNumber(serverMetrics.memory_usage, '%', 0) : 'N/A',
      icon: HardDrive,
      color: serverMetrics?.memory_usage > 80 ? 'text-red-600' : 'text-blue-600',
      bgColor: serverMetrics?.memory_usage > 80 ? 'bg-red-100 dark:bg-red-900/20' : 'bg-blue-100 dark:bg-blue-900/20',
      change: serverMetrics?.memory_usage > 80 ? 'High' : 'Normal',
      changeType: serverMetrics?.memory_usage > 80 ? 'negative' : 'positive'
    }
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-dark-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-dark-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            Overview of your MariaDB server and databases
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 text-sm text-dark-500 dark:text-dark-400">
            <div className="status-online"></div>
            <span>Server Online</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card animate-fade-in">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-dark-500 dark:text-dark-400">
                      {stat.name}
                    </p>
                    <p className="text-2xl font-bold text-dark-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <span className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="ml-2 text-sm text-dark-500 dark:text-dark-400">
                    from last hour
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Databases Overview */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
                  Databases
                </h3>
                <span className="badge badge-primary">
                  {databases?.length || 0} total
                </span>
              </div>
            </div>
            <div className="card-body">
              <div className="space-y-3">
                {databases?.slice(0, 5).map((db) => (
                  <div key={db.name} className="flex items-center justify-between p-3 bg-dark-50 dark:bg-dark-800/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Database className="h-5 w-5 text-brand-600" />
                      <div>
                        <p className="font-medium text-dark-900 dark:text-white">{db.name}</p>
                        <p className="text-sm text-dark-500 dark:text-dark-400">
                          {db.tables?.length || 0} tables
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon('online')}
                      <span className="text-sm text-green-600">Online</span>
                    </div>
                  </div>
                ))}
                {databases?.length > 5 && (
                  <div className="text-center py-2">
                    <span className="text-sm text-dark-500 dark:text-dark-400">
                      +{databases.length - 5} more databases
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Server Status */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
                Server Status
              </h3>
            </div>
            <div className="card-body space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-500 dark:text-dark-400">Status</span>
                <div className="flex items-center space-x-2">
                  {getStatusIcon('online')}
                  <span className="text-sm font-medium text-green-600">Online</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-500 dark:text-dark-400">Version</span>
                <span className="text-sm font-medium text-dark-900 dark:text-white">
                  {safeDisplay(serverMetrics?.version)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-500 dark:text-dark-400">Uptime</span>
                <span className="text-sm font-medium text-dark-900 dark:text-white">
                  {serverMetrics?.uptime ? formatDuration(serverMetrics.uptime) : 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-500 dark:text-dark-400">Connections</span>
                <span className="text-sm font-medium text-dark-900 dark:text-white">
                  {connections?.active || 0} / {connections?.max || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
                Quick Actions
              </h3>
            </div>
            <div className="card-body space-y-3">
              <button className="w-full btn btn-primary">
                <Database className="h-4 w-4 mr-2" />
                Create Database
              </button>
              <button className="w-full btn btn-outline">
                <Terminal className="h-4 w-4 mr-2" />
                Open SQL Editor
              </button>
              <button className="w-full btn btn-outline">
                <HardDrive className="h-4 w-4 mr-2" />
                Create Backup
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
            Recent Activity
          </h3>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  Database connection established
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  2 minutes ago
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
              <Database className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  New database created: test_db
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  15 minutes ago
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  High memory usage detected
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  1 hour ago
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;