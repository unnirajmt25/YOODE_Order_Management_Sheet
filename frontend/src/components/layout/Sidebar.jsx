import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, ListTodo, Settings, UserPlus } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import './Sidebar.css';

export const Sidebar = () => {
  const { currentUser } = useAppContext();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        Yoode Orders
      </div>

      <nav className="flex-col mt-4 gap-2 flex-1">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>

        {currentUser.role === 'CSR' && (
          <NavLink to="/create-order" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <PlusCircle size={20} /> Create Order
          </NavLink>
        )}

        {currentUser.role === 'ADMIN' && (
          <>
            <NavLink to="/create-employee" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <UserPlus size={20} /> Create Employee
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} /> Products
            </NavLink>
          </>
        )}

        <NavLink to="/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ListTodo size={20} />
          {currentUser.role === 'DESIGNER' ? 'Designer Queue' : 'Order Management'}
        </NavLink>

        <div className="mt-auto mb-4">
          <div className="nav-item">
            <Settings size={20} /> Settings
          </div>
        </div>
      </nav>
    </aside>
  );
};
