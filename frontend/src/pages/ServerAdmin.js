import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Server, 
  Settings, 
  Activity, 
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Database,
  Wrench,
  BarChart3
} from 'lucide-react';
import { serverAPI, databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ServerAdmin = () => {
  const [selectedDatabase, setSelectedDatabase] = useState('');
  const [selectedTable, setSelectedTable] = useState('');

  const { data: serverInfo, isLoading: serverLoading } = useQuery(
    'server-info',
    () => serverAPI.getInfo().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: serverConfig, isLoading: configLoading } = useQuery(
    'server-config',
    () => serverAPI.getConfig().then(res => res.data)
  );

  const { data: databases } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => res.data.databases)
  );

  const { data: tables } = useQuery(
    ['database-tables', selectedDatabase],
    () => selectedDatabase ? databaseAPI.getTables(selectedDatabase).then(res => res.data) : null,
    { enabled: !!selectedDatabase }
  );

  const flushLogsMutation = useMutation(
    () => serverAPI.flushLogs(),
    {
      onSuccess: () => {
        toast.success('Logs flushed successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to flush logs');
      }
    }
  );

  const optimizeTableMutation = useMutation(
    ({ database, table }) => serverAPI.optimizeTable(database, table),
    {
      onSuccess: () => {
        toast.success('Table optimized successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to optimize table');
      }
    }
  );

  const handleFlushLogs = () => {
    flushLogsMutation.mutate();
  };

  const handleOptimizeTable = () => {
    if (selectedDatabase && selectedTable) {
      optimizeTableMutation.mutate({ database: selectedDatabase, table: selectedTable });
    }
  };

  if (serverLoading || configLoading) {
    return <LoadingSpinner text="Loading server information..." />;
  }

  const serverStats = [
    {
      name: 'Server Status',
      value: serverInfo?.status === 'running' ? 'Online' : 'Offline',
      icon: serverInfo?.status === 'running' ? CheckCircle : AlertTriangle,
      color: serverInfo?.status === 'running' ? 'text-green-600' : 'text-red-600',
      bgColor: serverInfo?.status === 'running' ? 'bg-green-100' : 'bg-red-100'
    },
    {
      name: 'Version',
      value: serverInfo?.version || 'Unknown',
      icon: Server,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Platform',
      value: serverInfo?.platform || 'Unknown',
      icon: Settings,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      name: 'Uptime',
      value: serverInfo?.uptime || 'Unknown',
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  return (
    <div className="content-area">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Server className="h-8 w-8 text-blue-600 mr-3" />
          Server Administration
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage and monitor your MariaDB server
        </p>
      </div>

      {/* Server Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {serverStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card p-5">
              <div className="flex items-center">
                <div className={`flex-shrink-0 rounded-md p-3 ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Server Information */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Server Information</h3>
          </div>
          <div className="p-6">
            {serverInfo ? (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Data Directory</span>
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {serverInfo.data_directory}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Port</span>
                  <span className="text-sm font-medium text-gray-900">
                    {serverInfo.port}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Socket</span>
                  <span className="text-sm font-medium text-gray-900">
                    {serverInfo.socket}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Character Set</span>
                  <span className="text-sm font-medium text-gray-900">
                    {serverInfo.character_set_server}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Collation</span>
                  <span className="text-sm font-medium text-gray-900">
                    {serverInfo.collation_server}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Server className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No server data</h3>
              </div>
            )}
          </div>
        </div>

        {/* Server Actions */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Server Actions</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <button
                onClick={handleFlushLogs}
                disabled={flushLogsMutation.isLoading}
                className="w-full btn-outline flex items-center justify-center"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${flushLogsMutation.isLoading ? 'animate-spin' : ''}`} />
                {flushLogsMutation.isLoading ? 'Flushing...' : 'Flush Logs'}
              </button>
              
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Table Optimization</h4>
                <div className="space-y-3">
                  <select
                    value={selectedDatabase}
                    onChange={(e) => setSelectedDatabase(e.target.value)}
                    className="input"
                  >
                    <option value="">Select database</option>
                    {databases?.map(db => (
                      <option key={db.name} value={db.name}>{db.name}</option>
                    ))}
                  </select>
                  
                  <select
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="input"
                    disabled={!selectedDatabase}
                  >
                    <option value="">Select table</option>
                    {tables?.map(table => (
                      <option key={table.name} value={table.name}>{table.name}</option>
                    ))}
                  </select>
                  
                  <button
                    onClick={handleOptimizeTable}
                    disabled={!selectedDatabase || !selectedTable || optimizeTableMutation.isLoading}
                    className="w-full btn-primary"
                  >
                    <Wrench className="h-4 w-4 mr-2" />
                    {optimizeTableMutation.isLoading ? 'Optimizing...' : 'Optimize Table'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Server Configuration</h3>
        </div>
        <div className="p-6">
          {serverConfig ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Variable</th>
                    <th>Value</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(serverConfig).slice(0, 20).map(([key, value]) => (
                    <tr key={key}>
                      <td className="font-mono text-sm">{key}</td>
                      <td className="font-mono text-sm max-w-xs truncate">{String(value)}</td>
                      <td className="text-sm text-gray-500">
                        {/* You could add descriptions here */}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {Object.keys(serverConfig).length > 20 && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-500">
                    Showing first 20 configuration variables. 
                    Total: {Object.keys(serverConfig).length} variables.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <Settings className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No configuration data</h3>
            </div>
          )}
        </div>
      </div>

      {/* Database Engines */}
      <div className="card mt-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Database Engines</h3>
        </div>
        <div className="p-6">
          {serverInfo?.engines ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {serverInfo.engines.map((engine, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{engine.name}</h4>
                      <p className="text-sm text-gray-500">{engine.comment}</p>
                    </div>
                    <span className={`badge ${engine.support === 'YES' ? 'badge-success' : 'badge-warning'}`}>
                      {engine.support}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Database className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No engine data</h3>
            </div>
          )}
        </div>
      </div>

      {/* Character Sets and Collations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Character Sets</h3>
          </div>
          <div className="p-6">
            {serverInfo?.charsets ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {serverInfo.charsets.map((charset, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="font-mono text-sm">{charset.name}</span>
                    <span className="text-xs text-gray-500">{charset.description}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No character set data</h3>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Collations</h3>
          </div>
          <div className="p-6">
            {serverInfo?.collations ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {serverInfo.collations.slice(0, 20).map((collation, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="font-mono text-sm">{collation.name}</span>
                    <span className="text-xs text-gray-500">{collation.charset}</span>
                  </div>
                ))}
                {serverInfo.collations.length > 20 && (
                  <div className="text-center py-2">
                    <span className="text-xs text-gray-500">
                      And {serverInfo.collations.length - 20} more...
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No collation data</h3>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerAdmin;
