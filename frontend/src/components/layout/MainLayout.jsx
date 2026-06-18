import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, ListTodo, Users, LogOut, Settings } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Sidebar } from './Sidebar';
import './MainLayout.css';

export const MainLayout = () => {
  const { currentUser, logout } = useAppContext();

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold">{currentUser.name}</h2>
            <span className="badge badge-primary">{currentUser.role}</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={logout} className="text-danger hover:bg-danger-bg hover:text-danger">
              <LogOut size={20} className="mr-2 inline" /> Logout
            </Button>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
