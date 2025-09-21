import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  Terminal, 
  Play, 
  RotateCcw, 
  Download,
  AlertCircle,
  CheckCircle,
  Database,
  Clock,
  Loader2,
  Copy,
  Save,
  History
} from 'lucide-react';
import { databaseAPI, tableAPI } from '../services/api';
import toast from 'react-hot-toast';

const SQLQuery = () => {
  const [queryHistory, setQueryHistory] = useState([]);
  const [selectedDatabase, setSelectedDatabase] = useState('');
  const [executionTime, setExecutionTime] = useState(null);
  const [queryResults, setQueryResults] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: databases } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => res.data.databases)
  );

  const executeQuery = async (data) => {
    setIsExecuting(true);
    const startTime = Date.now();
    
    try {
      let response;
      
      if (data.query.trim().toLowerCase().startsWith('select')) {
        response = await tableAPI.query('_query', {
          sql: data.query,
          database: selectedDatabase || undefined
        });
      } else {
        response = await databaseAPI.execute(selectedDatabase, data.query);
      }
      
      const endTime = Date.now();
      setExecutionTime(endTime - startTime);
      setQueryResults(response.data);
      
      setQueryHistory(prev => [{
        query: data.query,
        timestamp: new Date(),
        executionTime: endTime - startTime,
        success: true
      }, ...prev.slice(0, 49)]);
      
      toast.success('Query executed successfully!');
    } catch (error) {
      const endTime = Date.now();
      setExecutionTime(endTime - startTime);
      setQueryResults({ error: error.response?.data?.message || 'Query execution failed' });
      
      setQueryHistory(prev => [{
        query: data.query,
        timestamp: new Date(),
        executionTime: endTime - startTime,
        success: false,
        error: error.response?.data?.message || 'Query execution failed'
      }, ...prev.slice(0, 49)]);
      
      toast.error('Query execution failed');
    } finally {
      setIsExecuting(false);
    }
  };

  const clearResults = () => {
    setQueryResults(null);
    setExecutionTime(null);
  };

  const loadQueryFromHistory = (query) => {
    reset({ query });
    setShowHistory(false);
  };

  const copyQuery = (query) => {
    navigator.clipboard.writeText(query);
    toast.success('Query copied to clipboard');
  };

  const exportResults = () => {
    if (!queryResults || queryResults.error) return;
    
    const csvContent = convertToCSV(queryResults);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Results exported successfully');
  };

  const convertToCSV = (data) => {
    if (!Array.isArray(data) || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',') 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
      }).join(','))
    ];
    
    return csvRows.join('\n');
  };

  const sampleQueries = [
    {
      name: 'Show all databases',
      query: 'SHOW DATABASES;',
      category: 'System'
    },
    {
      name: 'Show tables in current database',
      query: 'SHOW TABLES;',
      category: 'System'
    },
    {
      name: 'Show table structure',
      query: 'DESCRIBE table_name;',
      category: 'Schema'
    },
    {
      name: 'Select all records',
      query: 'SELECT * FROM table_name LIMIT 100;',
      category: 'Data'
    },
    {
      name: 'Show database size',
      query: 'SELECT table_schema AS "Database", ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS "Size (MB)" FROM information_schema.tables GROUP BY table_schema;',
      category: 'Analytics'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white flex items-center">
            <Terminal className="h-8 w-8 text-brand-600 mr-3" />
            SQL Query Interface
          </h1>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            Execute SQL queries against your MariaDB databases
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="btn btn-outline"
          >
            <History className="h-4 w-4 mr-2" />
            History ({queryHistory.length})
          </button>
          <button
            onClick={clearResults}
            className="btn btn-outline"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Query Editor */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Query Editor</h3>
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedDatabase}
                    onChange={(e) => setSelectedDatabase(e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">Select Database</option>
                    {databases && Array.isArray(databases) && databases.map(db => (
                      <option key={db.name} value={db.name}>{db.name}</option>
                    ))}
                  </select>
                  {executionTime && (
                    <div className="flex items-center text-sm text-dark-500 dark:text-dark-400">
                      <Clock className="h-4 w-4 mr-1" />
                      {executionTime}ms
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <form onSubmit={handleSubmit(executeQuery)}>
              <div className="card-body">
                <div className="form-group">
                  <label htmlFor="query" className="form-label">
                    SQL Query
                  </label>
                  <textarea
                    {...register('query', { required: 'Query is required' })}
                    rows={12}
                    className={`input font-mono text-sm ${errors.query ? 'input-error' : ''}`}
                    placeholder="Enter your SQL query here..."
                    style={{ resize: 'vertical' }}
                  />
                  {errors.query && (
                    <p className="form-error">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.query.message}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-dark-200 dark:border-dark-1000">
                  <div className="flex items-center space-x-3">
                    <button
                      type="submit"
                      disabled={isExecuting}
                      className="btn btn-primary"
                    >
                      {isExecuting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Executing...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Execute
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={clearResults}
                      className="btn btn-outline"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Clear
                    </button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => copyQuery(register('query').value || '')}
                      className="btn btn-ghost btn-sm"
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                    >
                      <Save className="h-4 w-4 mr-1" />
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Results */}
          {queryResults && (
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Query Results</h3>
                  {!queryResults.error && (
                    <button
                      onClick={exportResults}
                      className="btn btn-outline"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </button>
                  )}
                </div>
              </div>
              
              <div className="card-body">
                {queryResults.error ? (
                  <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Query Error</h3>
                        <p className="mt-1 text-sm text-red-700 dark:text-red-400">{queryResults.error}</p>
                      </div>
                    </div>
                  </div>
                ) : Array.isArray(queryResults) ? (
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr>
                          {Object.keys(queryResults[0] || {}).map(key => (
                            <th key={key}>{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {queryResults.map((row, index) => (
                          <tr key={index}>
                            {Object.values(row).map((value, cellIndex) => (
                              <td key={cellIndex} className="max-w-xs truncate">
                                {value !== null && value !== undefined ? String(value) : 'NULL'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex">
                      <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-medium text-green-800 dark:text-green-300">Query Executed</h3>
                        <p className="mt-1 text-sm text-green-700 dark:text-green-400">
                          {queryResults.message || 'Query executed successfully'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Sample Queries */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Sample Queries</h3>
            </div>
            <div className="card-body">
              <div className="space-y-2">
                {sampleQueries.map((sample, index) => (
                  <button
                    key={index}
                    onClick={() => reset({ query: sample.query })}
                    className="w-full text-left p-3 text-sm bg-dark-50 dark:bg-dark-800 hover:bg-dark-100 dark:hover:bg-dark-700 rounded-lg transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-dark-900 dark:text-white group-hover:text-brand-600 transition-colors">
                        {sample.name}
                      </div>
                      <span className="text-xs text-dark-500 dark:text-dark-400 bg-dark-200 dark:bg-dark-700 px-2 py-1 rounded">
                        {sample.category}
                      </span>
                    </div>
                    <div className="text-dark-500 dark:text-dark-400 font-mono text-xs mt-1 truncate">
                      {sample.query}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Query History */}
          {showHistory && queryHistory.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Query History</h3>
              </div>
              <div className="card-body">
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {queryHistory.slice(0, 10).map((item, index) => (
                    <div
                      key={index}
                      className="p-3 bg-dark-50 dark:bg-dark-800 hover:bg-dark-100 dark:hover:bg-dark-700 rounded-lg cursor-pointer transition-colors group"
                      onClick={() => loadQueryFromHistory(item.query)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {item.success ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="text-xs text-dark-500 dark:text-dark-400">
                            {item.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-dark-400 dark:text-dark-500">
                            {item.executionTime}ms
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyQuery(item.query);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-dark-200 dark:hover:bg-dark-600 rounded"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="text-sm text-dark-700 dark:text-dark-300 font-mono truncate">
                        {item.query}
                      </div>
                      {item.error && (
                        <div className="text-xs text-red-600 dark:text-red-400 mt-1 truncate">
                          {item.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Database Info */}
          {selectedDatabase && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Database Info</h3>
              </div>
              <div className="card-body">
                <div className="flex items-center mb-3">
                  <Database className="h-5 w-5 text-brand-600 mr-2" />
                  <span className="font-medium text-dark-900 dark:text-white">{selectedDatabase}</span>
                </div>
                <p className="text-sm text-dark-500 dark:text-dark-400">
                  Selected database for query execution
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SQLQuery;