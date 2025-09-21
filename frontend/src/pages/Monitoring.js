import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  Activity, 
  Database, 
  Users, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Server
} from 'lucide-react';
import { monitoringAPI, databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { safeDisplay } from '../utils/displayHelpers';
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Monitoring = () => {
  const [selectedDatabase, setSelectedDatabase] = useState('');
  const [timeRange, setTimeRange] = useState('1h');

  const { data: serverMetrics, isLoading: serverLoading } = useQuery(
    ['server-metrics', timeRange],
    () => monitoringAPI.getServer().then(res => res.data),
    { refetchInterval: 10000 }
  );

  const { data: databases } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => res.data.databases)
  );

  const { data: databaseMetrics } = useQuery(
    ['database-metrics', selectedDatabase],
    () => selectedDatabase ? monitoringAPI.getDatabase(selectedDatabase).then(res => res.data) : null,
    { enabled: !!selectedDatabase, refetchInterval: 10000 }
  );

  const { data: slowQueries } = useQuery(
    'slow-queries',
    () => monitoringAPI.getSlowQueries({ limit: 10 }).then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: connections } = useQuery(
    'connections',
    () => monitoringAPI.getConnections().then(res => res.data),
    { refetchInterval: 5000 }
  );

  if (serverLoading) {
    return <LoadingSpinner text="Loading monitoring data..." />;
  }

  const serverStats = [
    {
      name: 'Server Status',
      value: serverMetrics?.status === 'running' ? 'Online' : 'Offline',
      icon: serverMetrics?.status === 'running' ? CheckCircle : AlertTriangle,
      color: serverMetrics?.status === 'running' ? 'text-green-600' : 'text-red-600',
      bgColor: serverMetrics?.status === 'running' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
    },
    {
      name: 'Active Connections',
      value: serverMetrics?.connections?.active || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20'
    },
    {
      name: 'Max Connections',
      value: serverMetrics?.max_connections || 0,
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20'
    },
    {
      name: 'Uptime',
      value: serverMetrics?.uptime || 'Unknown',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20'
    }
  ];

  const connectionData = connections ? [
    { name: 'Active', value: connections.active, color: '#10B981' },
    { name: 'Idle', value: connections.idle, color: '#F59E0B' },
    { name: 'Max', value: connections.max, color: '#EF4444' }
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white">Monitoring Dashboard</h1>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            Real-time monitoring of your MariaDB server and databases
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 text-sm text-dark-500 dark:text-dark-400">
            <div className="status-online"></div>
            <span>Live Data</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {serverStats.map((stat) => {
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
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Connection Status</h3>
          </div>
          <div className="card-body">
            {connectionData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={connectionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {connectionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-12">
                <Activity className="mx-auto h-12 w-12 text-dark-400" />
                <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No connection data</h3>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Server Information</h3>
          </div>
          <div className="card-body">
            {serverMetrics ? (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-dark-500 dark:text-dark-400">Version</span>
                  <span className="text-sm font-medium text-dark-900 dark:text-white">
                    {safeDisplay(serverMetrics.version)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-dark-500 dark:text-dark-400">Platform</span>
                  <span className="text-sm font-medium text-dark-900 dark:text-white">
                    {safeDisplay(serverMetrics.platform)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-dark-500 dark:text-dark-400">Data Directory</span>
                  <span className="text-sm font-medium text-dark-900 dark:text-white truncate">
                    {safeDisplay(serverMetrics.data_directory)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-dark-500 dark:text-dark-400">Port</span>
                  <span className="text-sm font-medium text-dark-900 dark:text-white">
                    {safeDisplay(serverMetrics.port)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-dark-500 dark:text-dark-400">Socket</span>
                  <span className="text-sm font-medium text-dark-900 dark:text-white">
                    {safeDisplay(serverMetrics.socket)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Server className="mx-auto h-12 w-12 text-dark-400" />
                <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No server data</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Database Monitoring</h3>
        </div>
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <select
              value={selectedDatabase}
              onChange={(e) => setSelectedDatabase(e.target.value)}
              className="input"
            >
              <option value="">Select a database to monitor</option>
              {databases?.map(db => (
                <option key={db.name} value={db.name}>{db.name}</option>
              ))}
            </select>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="input"
            >
              <option value="1h">Last Hour</option>
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </div>
        </div>
      </div>

      {selectedDatabase && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Database Size</h3>
            </div>
            <div className="card-body">
              {databaseMetrics ? (
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-dark-500 dark:text-dark-400">Total Size</span>
                    <span className="text-sm font-medium text-dark-900 dark:text-white">
                      {databaseMetrics.size || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-dark-500 dark:text-dark-400">Data Size</span>
                    <span className="text-sm font-medium text-dark-900 dark:text-white">
                      {databaseMetrics.data_size || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-dark-500 dark:text-dark-400">Index Size</span>
                    <span className="text-sm font-medium text-dark-900 dark:text-white">
                      {databaseMetrics.index_size || 'N/A'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Database className="mx-auto h-12 w-12 text-dark-400" />
                  <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No database metrics</h3>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Table Statistics</h3>
            </div>
            <div className="card-body">
              {databaseMetrics?.tables ? (
                <div className="space-y-2">
                  {databaseMetrics.tables.slice(0, 5).map((table, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-dark-900 dark:text-white">{table.name}</span>
                      <span className="text-sm text-dark-500 dark:text-dark-400">{table.rows} rows</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Database className="mx-auto h-12 w-12 text-dark-400" />
                  <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No table data</h3>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Slow Queries</h3>
        </div>
        <div className="card-body">
          {slowQueries && slowQueries.length > 0 ? (
            <div className="space-y-4">
              {slowQueries.map((query, index) => (
                <div key={index} className="border border-dark-200 dark:border-dark-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-dark-900 dark:text-white">
                      Query #{index + 1}
                    </span>
                    <span className="text-sm text-dark-500 dark:text-dark-400">
                      {query.execution_time}ms
                    </span>
                  </div>
                  <div className="bg-dark-50 dark:bg-dark-800 rounded p-3">
                    <code className="text-sm text-dark-800 dark:text-dark-200 font-mono">
                      {query.query}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <TrendingUp className="mx-auto h-12 w-12 text-dark-400" />
              <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No slow queries</h3>
              <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
                Great! No slow queries detected.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Monitoring;
