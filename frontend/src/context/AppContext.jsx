import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [orders, setOrders] = useState([]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  useEffect(() => {

    fetch('/api/orders', {
      headers: getAuthHeaders()
    })
      .then(res => res.json())
      .then(data => {
        if (!data.error) setOrders(data);
      })
      .catch(err => console.error('Error fetching orders:', err));
  }, []);

  const login = async (username, password) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login failed', err);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const addOrder = async (formData) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData // FormData object
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert('Failed to save order: ' + (data.error || 'Unknown Error'));
        return false;
      }
      setOrders(prev => [data, ...prev]);
      return true;
    } catch (e) {
      console.error(e);
      alert('Network error while saving order.');
      return false;
    }
  };

  const updateOrderStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ status: newStatus })
      });
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === id ? updatedOrder : o));
    } catch (e) {
      console.error(e);
    }
  };

  const addComment = async (id, text) => {
    try {
      const res = await fetch(`/api/orders/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ author: currentUser.name, text })
      });
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === id ? updatedOrder : o));
    } catch (e) {
      console.error(e);
    }
  };

  const uploadProof = async (id, file) => {
    try {
      const data = new FormData();
      data.append('proof', file);
      data.append('uploadedBy', currentUser.name);

      const res = await fetch(`/api/orders/${id}/proofs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: data
      });
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === id ? updatedOrder : o));
    } catch (e) {
      console.error(e);
    }
  };

  const acceptOrder = async (id) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ 
          status: 'Assigned to Designer', 
          assignedTo: currentUser.id, 
          comment: { author: currentUser.name, text: `Order accepted by ${currentUser.name}.` } 
        })
      });
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === id ? updatedOrder : o));
    } catch (e) {
      console.error(e);
    }
  };

  const pullNextJob = async () => {
    try {
      const res = await fetch('/api/orders/assign-next', {
        method: 'POST',
        headers: getAuthHeaders()
      });
      
      if (!res.ok) {
        if (res.status === 404) return null;
        console.error('Failed to pull next job');
        return null;
      }
      
      const newJob = await res.json();
      setOrders([...orders.filter(o => o.id !== newJob.id), newJob]);
      return newJob;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const holdOrder = async (id, reason) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ 
          status: 'On Hold', 
          comment: { author: currentUser.name, text: `Job placed on hold. Reason: ${reason}` } 
        })
      });
      const updatedOrder = await res.json();
      setOrders(orders.map(o => o.id === id ? updatedOrder : o));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      orders,
      toggleRole: () => {}, // Deprecated, remove later
      login,
      logout,
      addOrder,
      updateOrderStatus,
      addComment,
      uploadProof,
      acceptOrder,
      pullNextJob,
      holdOrder
    }}>
      {children}
    </AppContext.Provider>
  );
};
