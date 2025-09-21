import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  UsersIcon as UsersIconIcon, 
  Plus, 
  Trash2, 
  Edit, 
  Shield,
  AlertCircle,
  CheckCircle,
  X,
  User,
  Key
} from 'lucide-react';
import { userAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const UsersIcon = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [roleChangeConfirm, setRoleChangeConfirm] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: users, isLoading: usersLoading } = useQuery(
    'users',
    () => userAPI.list().then(res => res.data)
  );

  const { data: systemUsersIcon, isLoading: systemUsersIconLoading } = useQuery(
    'system-users',
    () => userAPI.list().then(res => res.data)
  );

  const { data: roles } = useQuery(
    'roles',
    () => userAPI.getRoles().then(res => res.data)
  );

  const createMutation = useMutation(
    (data) => userAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        setShowCreateModal(false);
        reset();
        toast.success('User created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create user');
      }
    }
  );

  const deleteMutation = useMutation(
    ({ username, host }) => userAPI.delete(username, host),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        setDeleteConfirm(null);
        toast.success('User deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete user');
      }
    }
  );

  const changeRoleMutation = useMutation(
    ({ userId, role }) => userAPI.changeRole(userId, role),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        setRoleChangeConfirm(null);
        toast.success('User role updated successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update user role');
      }
    }
  );

  const onSubmit = (data) => {
    if (selectedUser) {
      setShowEditModal(false);
      setSelectedUser(null);
      reset();
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (user) => {
    deleteMutation.mutate({ username: user.username, host: user.host });
  };

  const handleRoleChange = (userId, role) => {
    changeRoleMutation.mutate({ userId, role });
  };

  const getRoleName = (role) => {
    switch (role) {
      case 0: return 'User';
      case 1: return 'Admin';
      case 2: return 'Super Admin';
      default: return 'Unknown';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 0: return 'badge-info';
      case 1: return 'badge-warning';
      case 2: return 'badge-danger';
      default: return 'badge-info';
    }
  };

  if (usersLoading || systemUsersIconLoading) {
    return <LoadingSpinner text="Loading users..." />;
  }

  return (
    <div className="content-area">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage MariaDB users and system user roles
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create User
          </button>
        </div>
      </div>

      {/* System UsersIcon */}
      <div className="card mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">System UsersIcon</h3>
        </div>
        <div className="p-6">
          {systemUsersIcon && systemUsersIcon.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {systemUsersIcon.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center">
                          <User className="h-5 w-5 text-gray-400 mr-3" />
                          <span className="font-medium text-gray-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="text-gray-900">{user.email}</td>
                      <td>
                        <span className={`badge ${getRoleColor(user.role)}`}>
                          {getRoleName(user.role)}
                        </span>
                      </td>
                      <td className="text-gray-500">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setRoleChangeConfirm(user)}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="Change role"
                          >
                            <Shield className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No system users</h3>
              <p className="mt-1 text-sm text-gray-500">
                System users will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MariaDB UsersIcon */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">MariaDB UsersIcon</h3>
        </div>
        <div className="p-6">
          {users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Host</th>
                    <th>Privileges</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={`${user.username}-${user.host}`}>
                      <td>
                        <div className="flex items-center">
                          <User className="h-5 w-5 text-gray-400 mr-3" />
                          <span className="font-medium text-gray-900">{user.username}</span>
                        </div>
                      </td>
                      <td className="text-gray-900">{user.host}</td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {user.privileges?.slice(0, 3).map((priv, index) => (
                            <span key={index} className="badge badge-info text-xs">
                              {priv}
                            </span>
                          ))}
                          {user.privileges?.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{user.privileges.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                          {user.status || 'Unknown'}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setDeleteConfirm(user)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No MariaDB users</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new MariaDB user.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create User
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Create MariaDB User</h3>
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
                      <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                        Username
                      </label>
                      <input
                        {...register('username', { required: 'Username is required' })}
                        type="text"
                        className="mt-1 input"
                        placeholder="Enter username"
                      />
                      {errors.username && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.username.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="host" className="block text-sm font-medium text-gray-700">
                        Host
                      </label>
                      <select
                        {...register('host', { required: 'Host is required' })}
                        className="mt-1 input"
                        defaultValue="localhost"
                      >
                        <option value="localhost">localhost</option>
                        <option value="%">% (Any host)</option>
                        <option value="127.0.0.1">127.0.0.1</option>
                      </select>
                      {errors.host && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.host.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <input
                        {...register('password', { required: 'Password is required' })}
                        type="password"
                        className="mt-1 input"
                        placeholder="Enter password"
                      />
                      {errors.password && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.password.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="privileges" className="block text-sm font-medium text-gray-700">
                        Privileges
                      </label>
                      <select
                        {...register('privileges')}
                        multiple
                        className="mt-1 input"
                        size="4"
                      >
                        <option value="SELECT">SELECT</option>
                        <option value="INSERT">INSERT</option>
                        <option value="UPDATE">UPDATE</option>
                        <option value="DELETE">DELETE</option>
                        <option value="CREATE">CREATE</option>
                        <option value="DROP">DROP</option>
                        <option value="ALTER">ALTER</option>
                        <option value="INDEX">INDEX</option>
                        <option value="ALL">ALL PRIVILEGES</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        Hold Ctrl/Cmd to select multiple privileges
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={createMutation.isLoading}
                    className="btn-primary sm:ml-3 sm:w-auto"
                  >
                    {createMutation.isLoading ? 'Creating...' : 'Create User'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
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
                      Delete User
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete the user "{deleteConfirm.username}"@{deleteConfirm.host}"? 
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleDelete(deleteConfirm)}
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

      {/* Role Change Modal */}
      {roleChangeConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg font-medium text-gray-900">
                      Change User Role
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Change role for user "{roleChangeConfirm.name}"
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <select
                    onChange={(e) => setRoleChangeConfirm({...roleChangeConfirm, newRole: Number(e.target.value)})}
                    className="input"
                    defaultValue={roleChangeConfirm.role}
                  >
                    <option value={0}>User</option>
                    <option value={1}>Admin</option>
                    <option value={2}>Super Admin</option>
                  </select>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleRoleChange(roleChangeConfirm.id, roleChangeConfirm.newRole || roleChangeConfirm.role)}
                  disabled={changeRoleMutation.isLoading}
                  className="btn-primary sm:ml-3 sm:w-auto"
                >
                  {changeRoleMutation.isLoading ? 'Updating...' : 'Update Role'}
                </button>
                <button
                  onClick={() => setRoleChangeConfirm(null)}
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

export default UsersIcon;
