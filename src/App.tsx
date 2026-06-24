/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppRole } from './types';
import Onboarding from './components/Onboarding';
import EduGuide from './components/EduGuide';
import CrewDashboard from './components/CrewDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [role, setRole] = useState<AppRole>('crew');
  const [userPoints, setUserPoints] = useState<number>(350);

  return (
    <div className="min-h-screen bg-gray-100 selection:bg-emerald-500 selection:text-white">
      {role === 'onboarding' && (
        <Onboarding onSelectRole={setRole} />
      )}

      {role === 'citizen' && (
        <EduGuide 
          onBackToHome={() => setRole('onboarding')} 
          userPoints={userPoints} 
          setUserPoints={setUserPoints} 
        />
      )}

      {role === 'crew' && (
        <CrewDashboard onBackToHome={() => setRole('onboarding')} />
      )}

      {role === 'admin' && (
        <AdminDashboard onBackToHome={() => setRole('onboarding')} />
      )}
    </div>
  );
}

