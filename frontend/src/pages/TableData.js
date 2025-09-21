import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  Table, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X
} from 'lucide-react';
import { tableAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const TableData = () => {
  const { name: database, table } = useParams();
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('ASC');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset } = useForm();

  const queryParams = useMemo(() => {
    const params = {
      database,
      limit: pageSize,
      offset: (currentPage - 1) * pageSize
    };
    
    if (searchTerm) {
      params.filter = `name LIKE '%${searchTerm}%' OR id LIKE '%${searchTerm}%'`;
    }
    
    if (sortField) {
      params.sort = `${sortField} ${sortDirection}`;
    }
    
    return params;
  }, [database, currentPage, pageSize, searchTerm, sortField, sortDirection]);

  const { data: tableData, isLoading: dataLoading } = useQuery(
    ['table-data', table, queryParams],
    () => tableAPI.getData(table, queryParams).then(res => res.data),
    { keepPreviousData: true }
  );

  const { data: tableCount, isLoading: countLoading } = useQuery(
    ['table-count', table, searchTerm],
    () => tableAPI.count(table, { database, filter: searchTerm ? `name LIKE '%${searchTerm}%'` : undefined }).then(res => res.data)
  );

  const createMutation = useMutation(
    (data) => tableAPI.create(table, { ...data, database }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['table-data', table]);
        queryClient.invalidateQueries(['table-count', table]);
        setShowCreateModal(false);
        reset();
        toast.success('Record created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create record');
      }
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => tableAPI.update(table, id, { ...data, database }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['table-data', table]);
        setShowEditModal(false);
        setSelectedRecord(null);
        reset();
        toast.success('Record updated successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update record');
      }
    }
  );

  const deleteMutation = useMutation(
    (id) => tableAPI.delete(table, id, { database }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['table-data', table]);
        queryClient.invalidateQueries(['table-count', table]);
        setDeleteConfirm(null);
        toast.success('Record deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete record');
      }
    }
  );

  const onSubmit = (data) => {
    if (selectedRecord) {
      updateMutation.mutate({ id: selectedRecord.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    reset(record);
    setShowEditModal(true);
  };

  const handleDelete = (id) => {
    deleteMutation.mutate(id);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortField(field);
      setSortDirection('ASC');
    }
  };

  const totalPages = Math.ceil((tableCount?.count || 0) / pageSize);

  if (dataLoading || countLoading) {
    return <LoadingSpinner text="Loading table data..." />;
  }

  const columns = tableData && tableData.length > 0 ? Object.keys(tableData[0]) : [];

  return (
    <div className="content-area">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate(`/databases/${database}`)}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <Table className="h-8 w-8 text-blue-600 mr-3" />
                {table}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {database} database • {tableCount?.count || 0} records
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Record
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="input"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>
                    <button
                      onClick={() => handleSort(column)}
                      className="flex items-center space-x-1 hover:text-gray-900"
                    >
                      <span>{column}</span>
                      {sortField === column && (
                        <span className="text-xs">
                          {sortDirection === 'ASC' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tableData && tableData.length > 0 ? (
                tableData.map((record, index) => (
                  <tr key={record.id || index} className="hover:bg-gray-50">
                    {columns.map((column) => (
                      <td key={column} className="max-w-xs truncate">
                        {record[column] !== null && record[column] !== undefined 
                          ? String(record[column]) 
                          : 'NULL'
                        }
                      </td>
                    ))}
                    <td>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(record)}
                          className="p-1 text-gray-400 hover:text-blue-600"
                          title="Edit record"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(record)}
                          className="p-1 text-gray-400 hover:text-red-600"
                          title="Delete record"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length + 1} className="text-center py-12">
                    <Table className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No records</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Get started by adding a new record.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="btn-outline"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="btn-outline"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span>
                  {' '}to{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * pageSize, tableCount?.count || 0)}
                  </span>
                  {' '}of{' '}
                  <span className="font-medium">{tableCount?.count || 0}</span>
                  {' '}results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === page
                            ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {selectedRecord ? 'Edit Record' : 'Add New Record'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false);
                        setShowEditModal(false);
                        setSelectedRecord(null);
                        reset();
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {columns.filter(col => col !== 'id').map((column) => (
                      <div key={column}>
                        <label htmlFor={column} className="block text-sm font-medium text-gray-700">
                          {column}
                        </label>
                        <input
                          {...register(column)}
                          type="text"
                          className="mt-1 input"
                          placeholder={`Enter ${column}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={createMutation.isLoading || updateMutation.isLoading}
                    className="btn-primary sm:ml-3 sm:w-auto"
                  >
                    {createMutation.isLoading || updateMutation.isLoading 
                      ? 'Saving...' 
                      : selectedRecord ? 'Update Record' : 'Create Record'
                    }
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setShowEditModal(false);
                      setSelectedRecord(null);
                      reset();
                    }}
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
                      Delete Record
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete this record? This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleDelete(deleteConfirm.id)}
                  disabled={deleteMutation.isLoading}
                  className="btn-danger sm:ml-3 sm:w-auto"
                >
                  {deleteMutation.isLoading ? 'Deleting...' : 'Delete'}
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

export default TableData;
