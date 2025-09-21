import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  Database, 
  Plus, 
  Trash2, 
  Eye, 
  AlertCircle,
  X,
  Search,
  MoreVertical,
  RefreshCw
} from 'lucide-react';
import { databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Databases = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: databases, isLoading, error } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => {
      return res.data.databases;
    })
  );


  const createMutation = useMutation(
    (data) => databaseAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('databases');
        setShowCreateModal(false);
        reset();
        toast.success('Database created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create database');
      }
    }
  );

  const deleteMutation = useMutation(
    (name) => databaseAPI.delete(name),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('databases');
        setDeleteConfirm(null);
        toast.success('Database deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete database');
      }
    }
  );

  const onSubmit = (data) => {
    createMutation.mutate(data);
  };

  const handleDelete = (name) => {
    deleteMutation.mutate(name);
  };

  const filteredDatabases = databases && Array.isArray(databases) ? databases
    .filter(db => 
      db.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const aValue = a[sortBy] || '';
      const bValue = b[sortBy] || '';
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }) : [];

  if (isLoading) {
    return <LoadingSpinner text="Loading databases..." />;
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">
            <AlertCircle className="mx-auto h-12 w-12" />
          </div>
          <h3 className="text-lg font-medium text-dark-900 dark:text-white">Error loading databases</h3>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            {error.message || 'Failed to load databases'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 btn btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white">Databases</h1>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            Manage your MariaDB databases
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => queryClient.invalidateQueries('databases')}
            className="btn btn-outline"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Database
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-dark-400" />
              <input
                type="text"
                placeholder="Search databases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input"
              >
                <option value="name">Name</option>
                <option value="size">Size</option>
                <option value="tables">Tables</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="btn btn-outline"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Databases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDatabases && filteredDatabases.length > 0 ? (
          filteredDatabases.map((db) => (
            <div key={db.name} className="card hover:shadow-medium transition-all duration-200 group">
              <div className="card-body">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-brand-100 dark:bg-brand-900/20 rounded-lg">
                      <Database className="h-6 w-6 text-brand-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-dark-900 dark:text-white group-hover:text-brand-600 transition-colors">
                        {db.name}
                      </h3>
                      <p className="text-sm text-dark-500 dark:text-dark-400">
                        {db.tables?.length || 0} tables
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setDeleteConfirm(db.name)}
                      className="p-2 text-dark-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete database"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 transition-colors opacity-0 group-hover:opacity-100">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Charset:</span>
                    <span className="font-medium text-dark-900 dark:text-white">{db.charset || 'utf8mb4'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Collation:</span>
                    <span className="font-medium text-dark-900 dark:text-white">{db.collation || 'utf8mb4_unicode_ci'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Size:</span>
                    <span className="font-medium text-dark-900 dark:text-white">{db.size || 'N/A'}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-dark-200 dark:border-dark-1000">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="status-online"></div>
                      <span className="text-sm text-green-600 font-medium">Online</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={`/databases/${db.name}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full">
            <div className="text-center py-12">
              <Database className="mx-auto h-12 w-12 text-dark-400" />
              <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No databases found</h3>
              <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
                {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating a new database.'}
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Database
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Database Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content">
            <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="card-header">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Create Database</h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                <div className="card-body space-y-4">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Database Name
                    </label>
                    <input
                      {...register('name', { 
                        required: 'Database name is required',
                        pattern: {
                          value: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                          message: 'Database name must start with a letter and contain only letters, numbers, and underscores'
                        }
                      })}
                      type="text"
                      className={`input ${errors.name ? 'input-error' : ''}`}
                      placeholder="Enter database name"
                    />
                    {errors.name && (
                      <p className="form-error">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="charset" className="form-label">
                      Character Set
                    </label>
                    <select
                      {...register('charset')}
                      className="input"
                      defaultValue="utf8mb4"
                    >
                      <option value="utf8mb4">utf8mb4</option>
                      <option value="utf8">utf8</option>
                      <option value="latin1">latin1</option>
                      <option value="ascii">ascii</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="collation" className="form-label">
                      Collation
                    </label>
                    <select
                      {...register('collation')}
                      className="input"
                      defaultValue="utf8mb4_unicode_ci"
                    >
                      <option value="utf8mb4_unicode_ci">utf8mb4_unicode_ci</option>
                      <option value="utf8mb4_general_ci">utf8mb4_general_ci</option>
                      <option value="utf8_unicode_ci">utf8_unicode_ci</option>
                      <option value="utf8_general_ci">utf8_general_ci</option>
                    </select>
                  </div>
                </div>
                
                <div className="card-footer">
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createMutation.isLoading}
                      className="btn btn-primary"
                    >
                      {createMutation.isLoading ? 'Creating...' : 'Create Database'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content">
            <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
              <div className="card-header">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg mr-3">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
                    Delete Database
                  </h3>
                </div>
              </div>
              
              <div className="card-body">
                <p className="text-sm text-dark-500 dark:text-dark-400">
                  Are you sure you want to delete the database <strong>"{deleteConfirm}"</strong>? 
                  This action cannot be undone and will permanently delete all data in this database.
                </p>
              </div>
              
              <div className="card-footer">
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(deleteConfirm)}
                    disabled={deleteMutation.isLoading}
                    className="btn btn-danger"
                  >
                    {deleteMutation.isLoading ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Databases;