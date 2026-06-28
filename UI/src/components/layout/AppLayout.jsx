import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="lg:ml-[270px] min-h-screen flex flex-col">
        <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/60">
          <TopBar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        </div>
        <motion.main
          key="main"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 px-4 md:px-6 pb-8 pt-5"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}