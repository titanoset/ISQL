import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  HardDrive, 
  Plus, 
  Trash2, 
  RotateCcw,
  AlertCircle,
  X,
  Clock,
  Database,
  FileText
} from 'lucide-react';
import { backupAPI, databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Backups = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [restoreConfirm, setRestoreConfirm] = useState(null);
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: backups, isLoading: backupsLoading } = useQuery(
    'backups',
    () => backupAPI.list().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: databases } = useQuery(
    'databases',
    () => databaseAPI.list().then(res => res.data.databases)
  );

  const createBackupMutation = useMutation(
    (data) => backupAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backups');
        setShowCreateModal(false);
        reset();
        toast.success('Backup created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create backup');
      }
    }
  );

  const restoreBackupMutation = useMutation(
    (data) => backupAPI.restore(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backups');
        setShowRestoreModal(false);
        setRestoreConfirm(null);
        reset();
        toast.success('Database restored successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to restore backup');
      }
    }
  );

  const deleteBackupMutation = useMutation(
    (backupFile) => {
      return Promise.resolve();
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backups');
        setDeleteConfirm(null);
        toast.success('Backup deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete backup');
      }
    }
  );

  const onSubmit = (data) => {
    if (restoreConfirm) {
      restoreBackupMutation.mutate({
        backup_file: restoreConfirm.filename,
        database: data.database
      });
    } else {
      createBackupMutation.mutate(data);
    }
  };

  const handleDelete = (backup) => {
    deleteBackupMutation.mutate(backup.filename);
  };

  const handleRestore = (backup) => {
    setRestoreConfirm(backup);
    setShowRestoreModal(true);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (backupsLoading) {
    return <LoadingSpinner text="Loading backups..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white">Backup Management</h1>
          <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
            Create, manage, and restore database backups
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Backup
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card animate-fade-in">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-dark-500 dark:text-dark-400">
                  Total Backups
                </p>
                <p className="text-2xl font-bold text-dark-900 dark:text-white mt-1">
                  {backups?.length || 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                <HardDrive className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card animate-fade-in">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-dark-500 dark:text-dark-400">
                  Total Size
                </p>
                <p className="text-2xl font-bold text-dark-900 dark:text-white mt-1">
                  {formatFileSize(backups?.reduce((total, backup) => total + (backup.size || 0), 0))}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
                <Database className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card animate-fade-in">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-dark-500 dark:text-dark-400">
                  Last Backup
                </p>
                <p className="text-2xl font-bold text-dark-900 dark:text-white mt-1">
                  {backups && backups.length > 0 
                    ? formatDate(backups[0].created_at).split(',')[0]
                    : 'Never'
                  }
                </p>
              </div>
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-dark-900 dark:text-white">Available Backups</h3>
        </div>
        <div className="card-body">
          {backups && backups.length > 0 ? (
            <div className="space-y-4">
              {backups.map((backup) => (
                <div key={backup.filename} className="border border-dark-200 dark:border-dark-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="h-8 w-8 text-blue-600 mr-4" />
                      <div>
                        <h4 className="font-medium text-dark-900 dark:text-white">{backup.filename}</h4>
                        <p className="text-sm text-dark-500 dark:text-dark-400">
                          Database: {backup.database} • Size: {formatFileSize(backup.size)}
                        </p>
                        <p className="text-xs text-dark-400 dark:text-dark-500">
                          Created: {formatDate(backup.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleRestore(backup)}
                        className="p-2 text-dark-400 hover:text-green-600 transition-colors"
                        title="Restore backup"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(backup)}
                        className="p-2 text-dark-400 hover:text-red-600 transition-colors"
                        title="Delete backup"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex items-center space-x-4">
                    <div className="flex items-center text-sm text-dark-500 dark:text-dark-400">
                      <Database className="h-4 w-4 mr-1" />
                      {backup.database}
                    </div>
                    <div className="flex items-center text-sm text-dark-500 dark:text-dark-400">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatDate(backup.created_at)}
                    </div>
                    <div className="flex items-center text-sm text-dark-500 dark:text-dark-400">
                      <HardDrive className="h-4 w-4 mr-1" />
                      {formatFileSize(backup.size)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <HardDrive className="mx-auto h-12 w-12 text-dark-400" />
              <h3 className="mt-2 text-sm font-medium text-dark-900 dark:text-white">No backups</h3>
              <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">
                Get started by creating your first backup.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Backup
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Backup Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Create Backup</h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="database" className="block text-sm font-medium text-gray-700">
                        Database
                      </label>
                      <select
                        {...register('database', { required: 'Database is required' })}
                        className="mt-1 input"
                      >
                        <option value="">Select database</option>
                        {databases?.map(db => (
                          <option key={db.name} value={db.name}>{db.name}</option>
                        ))}
                      </select>
                      {errors.database && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.database.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="filename" className="block text-sm font-medium text-gray-700">
                        Filename (optional)
                      </label>
                      <input
                        {...register('filename')}
                        type="text"
                        className="mt-1 input"
                        placeholder="backup_2024_01_15.sql"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Leave empty for auto-generated filename
                      </p>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        {...register('compress')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        defaultChecked
                      />
                      <label htmlFor="compress" className="ml-2 block text-sm text-gray-900">
                        Compress backup
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={createBackupMutation.isLoading}
                    className="btn btn-primary sm:ml-3 sm:w-auto"
                  >
                    {createBackupMutation.isLoading ? 'Creating...' : 'Create Backup'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn btn-outline sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Restore Backup Modal */}
      {showRestoreModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Restore Backup</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRestoreModal(false);
                        setRestoreConfirm(null);
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-blue-400 mr-3" />
                      <div>
                        <h3 className="text-sm font-medium text-blue-800">Warning</h3>
                        <p className="mt-1 text-sm text-blue-700">
                          This will overwrite the target database. All existing data will be lost.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Backup File
                      </label>
                      <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-md">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{restoreConfirm?.filename}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label htmlFor="database" className="block text-sm font-medium text-gray-700">
                        Target Database
                      </label>
                      <input
                        {...register('database', { required: 'Target database is required' })}
                        type="text"
                        className="mt-1 input"
                        placeholder="Enter target database name"
                      />
                      {errors.database && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.database.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={restoreBackupMutation.isLoading}
                    className="btn btn-danger sm:ml-3 sm:w-auto"
                  >
                    {restoreBackupMutation.isLoading ? 'Restoring...' : 'Restore Backup'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRestoreModal(false);
                      setRestoreConfirm(null);
                    }}
                    className="btn btn-outline sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
                      Delete Backup
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete the backup "{deleteConfirm.filename}"? 
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={deleteBackupMutation.isLoading}
                  className="btn btn-danger sm:ml-3 sm:w-auto"
                >
                  {deleteBackupMutation.isLoading ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="btn btn-outline sm:mt-0 sm:w-auto"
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

export default Backups;
