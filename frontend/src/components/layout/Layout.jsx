import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:ml-64">
        <TopBar />
        <main className="p-6 animate-fadeIn">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
