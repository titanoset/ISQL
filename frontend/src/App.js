import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Databases from './pages/Databases';
import DatabaseDetail from './pages/DatabaseDetail';
import Tables from './pages/Tables';
import TableData from './pages/TableData';
import Users from './pages/Users';
import Monitoring from './pages/Monitoring';
import Backups from './pages/Backups';
import ServerAdmin from './pages/ServerAdmin';
import SQLQuery from './pages/SQLQuery';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/databases" element={<Databases />} />
        <Route path="/databases/:name" element={<DatabaseDetail />} />
        <Route path="/databases/:name/tables" element={<Tables />} />
        <Route path="/databases/:name/tables/:table" element={<TableData />} />
        <Route path="/users" element={<Users />} />
        <Route path="/monitoring" element={<Monitoring />} />
        <Route path="/backups" element={<Backups />} />
        <Route path="/server" element={<ServerAdmin />} />
        <Route path="/sql" element={<SQLQuery />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
