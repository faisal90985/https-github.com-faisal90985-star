import React, { useState } from 'react';
import { VillaLocator } from './components/VillaLocator';
import { Advertisements } from './components/Advertisements';
import { Management } from './components/Management';
import { Complaints } from './components/Complaints';
import { Emergency } from './components/Emergency';
import { Admin } from './components/Admin';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { MasjidModal } from './components/MasjidModal';
import { MartModal } from './components/MartModal';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.VillaLocator);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isManagementLoggedIn, setIsManagementLoggedIn] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.VillaLocator:
        return <VillaLocator isAdminLoggedIn={isAdminLoggedIn} />;
      case Tab.Advertisements:
        return <Advertisements />;
      case Tab.Management:
        return <Management isManagementLoggedIn={isManagementLoggedIn} setIsManagementLoggedIn={setIsManagementLoggedIn} />;
      case Tab.Complaints:
        return <Complaints isManagementLoggedIn={isManagementLoggedIn} />;
      case Tab.Emergency:
        return <Emergency isAdminLoggedIn={isAdminLoggedIn} isManagementLoggedIn={isManagementLoggedIn} />;
      case Tab.Admin:
        return <Admin isAdminLoggedIn={isAdminLoggedIn} setIsAdminLoggedIn={setIsAdminLoggedIn} />;
      default:
        return <VillaLocator isAdminLoggedIn={isAdminLoggedIn} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 pb-20 md:pb-0">
      <Header />
      <main className="container mx-auto p-4">
        {renderContent()}
      </main>
      <MasjidModal isAdmin={isAdminLoggedIn} />
      <MartModal />
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;