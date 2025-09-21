import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  Database, 
  Table, 
  Plus, 
  Trash2, 
  Eye, 
  AlertCircle,
  X,
  ArrowLeft
} from 'lucide-react';
import { databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const DatabaseDetail = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [showCreateTableModal, setShowCreateTableModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: database, isLoading: dbLoading } = useQuery(
    ['database', name],
    () => databaseAPI.get(name).then(res => res.data)
  );

  const { data: tables, isLoading: tablesLoading } = useQuery(
    ['database-tables', name],
    () => databaseAPI.getTables(name).then(res => res.data)
  );

  const createTableMutation = useMutation(
    (data) => databaseAPI.execute(name, data.query),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['database-tables', name]);
        setShowCreateTableModal(false);
        reset();
        toast.success('Table created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create table');
      }
    }
  );

  const deleteTableMutation = useMutation(
    (tableName) => databaseAPI.execute(name, `DROP TABLE \`${tableName}\``),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['database-tables', name]);
        setDeleteConfirm(null);
        toast.success('Table deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete table');
      }
    }
  );

  const onSubmit = (data) => {
    const query = `CREATE TABLE \`${data.tableName}\` (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ${data.columns.map(col => `\`${col.name}\` ${col.type}${col.nullable ? '' : ' NOT NULL'}`).join(',\n      ')}
    )`;
    createTableMutation.mutate({ query });
  };

  const handleDeleteTable = (tableName) => {
    deleteTableMutation.mutate(tableName);
  };

  if (dbLoading || tablesLoading) {
    return <LoadingSpinner text="Loading database details..." />;
  }

  return (
    <div className="content-area">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/databases')}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <Database className="h-8 w-8 text-blue-600 mr-3" />
                {name}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Database details and table management
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateTableModal(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Table
          </button>
        </div>
      </div>

      {/* Database Info */}
      <div className="card mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Database Information</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <dt className="text-sm font-medium text-gray-500">Character Set</dt>
              <dd className="mt-1 text-sm text-gray-900">{database?.charset || 'utf8mb4'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Collation</dt>
              <dd className="mt-1 text-sm text-gray-900">{database?.collation || 'utf8mb4_unicode_ci'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Size</dt>
              <dd className="mt-1 text-sm text-gray-900">{database?.size || 'N/A'}</dd>
            </div>
          </div>
        </div>
      </div>

      {/* Tables Section */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Tables</h3>
        </div>
        <div className="p-6">
          {tables && tables.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tables.map((table) => (
                <div key={table.name} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Table className="h-6 w-6 text-gray-400 mr-3" />
                      <div>
                        <h4 className="font-medium text-gray-900">{table.name}</h4>
                        <p className="text-sm text-gray-500">
                          {table.rows || 0} rows
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/databases/${name}/tables/${table.name}`)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                        title="View table data"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(table.name)}
                        className="p-2 text-gray-400 hover:text-red-600"
                        title="Delete table"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Engine:</span>
                      <span className="text-gray-900">{table.engine || 'InnoDB'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Size:</span>
                      <span className="text-gray-900">{table.size || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Table className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No tables</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new table.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateTableModal(true)}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Table
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Table Modal */}
      {showCreateTableModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Create Table</h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateTableModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="tableName" className="block text-sm font-medium text-gray-700">
                        Table Name
                      </label>
                      <input
                        {...register('tableName', { 
                          required: 'Table name is required',
                          pattern: {
                            value: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                            message: 'Table name must start with a letter and contain only letters, numbers, and underscores'
                          }
                        })}
                        type="text"
                        className="mt-1 input"
                        placeholder="Enter table name"
                      />
                      {errors.tableName && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.tableName.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Columns
                      </label>
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Column name"
                            className="input text-sm"
                            disabled
                          />
                          <select className="input text-sm" disabled>
                            <option>Type</option>
                          </select>
                          <div className="flex items-center">
                            <input type="checkbox" className="mr-1" disabled />
                            <span className="text-sm text-gray-500">Nullable</span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500">
                          Basic table with ID column will be created. You can add more columns later using SQL.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={createTableMutation.isLoading}
                    className="btn-primary sm:ml-3 sm:w-auto"
                  >
                    {createTableMutation.isLoading ? 'Creating...' : 'Create Table'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateTableModal(false)}
                    className="btn-outline sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Table Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <AlertCircle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg font-medium text-gray-900">
                      Delete Table
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete the table "{deleteConfirm}"? 
                        This action cannot be undone and will permanently delete all data in this table.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleDeleteTable(deleteConfirm)}
                  disabled={deleteTableMutation.isLoading}
                  className="btn-danger sm:ml-3 sm:w-auto"
                >
                  {deleteTableMutation.isLoading ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="btn-outline sm:mt-0 sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatabaseDetail;
