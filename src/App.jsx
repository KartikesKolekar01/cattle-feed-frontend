import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CattleList from './components/CattleList';
import CattleForm from './components/CattleForm';
import FeedList from './components/FeedList';
import FeedForm from './components/FeedForm';
import PurchaseList from './components/PurchaseList';
import PurchaseForm from './components/PurchaseForm';

// ✅ NEW: Import Analytics Dashboard
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* ✅ NEW: Analytics Route */}
            <Route path="analytics" element={<AnalyticsDashboard />} />
            
            {/* Cattle Routes */}
            <Route path="cattle" element={<CattleList />} />
            <Route path="cattle/new" element={<CattleForm />} />
            <Route path="cattle/edit/:id" element={<CattleForm />} />
            
            {/* Feed Routes */}
            <Route path="feed" element={<FeedList />} />
            <Route path="feed/new" element={<FeedForm />} />
            <Route path="feed/edit/:id" element={<FeedForm />} />
            
            {/* Purchase Routes */}
            <Route path="purchases" element={<PurchaseList />} />
            <Route path="purchases/new" element={<PurchaseForm />} />
            <Route path="purchases/edit/:id" element={<PurchaseForm />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;