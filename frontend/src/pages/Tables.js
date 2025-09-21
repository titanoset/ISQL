import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Table, 
  Eye, 
  ArrowLeft
} from 'lucide-react';
import { databaseAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Tables = () => {
  const { name: database } = useParams();
  const navigate = useNavigate();

  const { data: tables, isLoading } = useQuery(
    ['database-tables', database],
    () => databaseAPI.getTables(database).then(res => res.data)
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading tables..." />;
  }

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
                Tables in {database}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage tables and their data
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables && tables.length > 0 ? (
          tables.map((table) => (
            <div key={table.name} className="card">
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Table className="h-8 w-8 text-blue-600 mr-3" />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{table.name}</h3>
                      <p className="text-sm text-gray-500">
                        {table.rows || 0} rows
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => navigate(`/databases/${database}/tables/${table.name}`)}
                      className="p-2 text-gray-400 hover:text-blue-600"
                      title="View table data"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Engine:</span>
                    <span className="text-gray-900">{table.engine || 'InnoDB'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Size:</span>
                    <span className="text-gray-900">{table.size || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Collation:</span>
                    <span className="text-gray-900">{table.collation || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full">
            <div className="text-center py-12">
              <Table className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No tables</h3>
              <p className="mt-1 text-sm text-gray-500">
                This database doesn't have any tables yet.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tables;
