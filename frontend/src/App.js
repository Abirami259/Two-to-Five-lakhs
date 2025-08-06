import React from 'react';
import { Routes, Route } from 'react-router-dom';

import HomePage from './HomePage';
import HODLoginPage from './HODLoginPage';
import HODDashboard from './HODDashboard'; 
import AdminLoginPage from './AdminLoginPage';
import AdminDashboard from './AdminDashboard'; 
import AdminRegisterPage from './AdminRegisterPage';
import HODStep2Approval from './HODStep2Approval';

import TwoToFiveLakhsManagement from './components/TwoToFiveLakhsManagement';
import NewPurchaseForm from './components/NewPurchaseForm';
import PurchaseDetails from './components/PurchaseDetails';
import BfMinutesMeeting from './components/BfMinutesMeeting';
import BfConvenerApproval from './components/BfConvenerApproval';

function App() {
  return (
    <div className="bg-gray-900 text-white min-h-screen p-8">
      
      <Routes>
        {/* User's provided routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/hod-login" element={<HODLoginPage />} />
        <Route path="/hod-dashboard" element={<HODDashboard />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-register" element={<AdminRegisterPage />} />
        
        {/* Our purchase workflow routes */}
        <Route path="/2-to-5-lakhs-management" element={<TwoToFiveLakhsManagement />} />
        <Route path="/2-to-5-lakhs-management/new-purchase" element={<NewPurchaseForm />} />
        <Route path="/2-to-5-lakhs-management/purchasedetails" element={<PurchaseDetails/>} />
        <Route path="/2-to-5-lakhs-management/step1/:purchaseId" element={<BfMinutesMeeting />} />
        <Route path="/2-to-5-lakhs-management/step2/:purchaseId" element={<BfConvenerApproval />} />
        <Route path="/hod/step2-approval" element={<HODStep2Approval />} />
      </Routes>
    </div>
  );
}

export default App;
