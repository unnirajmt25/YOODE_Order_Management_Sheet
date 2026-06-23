import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { UserPlus, Edit2, X, Eye, EyeOff } from 'lucide-react';

export const CreateEmployee = () => {
  const [formData, setFormData] = useState({
    employeeId: '',
    fullName: '',
    mobNumber: '',
    email: '',
    roleId: '',
    status: true,
    password: ''
  });

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [users, setUsers] = useState([]);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch users', err);
    }
  };

  useEffect(() => {
    // Fetch available roles
    const fetchRoles = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/roles', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setRoles(data.map(r => ({ label: r.RoleName, value: r.RoleID })));
        }
      } catch (err) {
        console.error('Failed to load roles', err);
      }
    };
    fetchRoles();
    fetchUsers();
  }, []);

  const handleEditClick = (user) => {
    setEditingUser(user);
    setEditFormData({
      employeeId: user.Username,
      fullName: user.FullName,
      mobNumber: user.MobileNumber || '',
      email: user.Email || '',
      roleId: user.RoleID,
      status: user.IsActive,
      password: ''
    });
    setEditError('');
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/users/${editingUser.UserID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editFormData)
      });

      const data = await res.json();
      if (res.ok) {
        setEditingUser(null);
        fetchUsers();
      } else {
        setEditError(data.error || 'Failed to update employee');
      }
    } catch (err) {
      setEditError('Network error. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (res.ok) {
        setMessage('Employee created successfully!');
        setFormData({
          employeeId: '',
          fullName: '',
          mobNumber: '',
          email: '',
          roleId: '',
          status: true,
          password: ''
        });
        fetchUsers();
      } else {
        setError(data.error || 'Failed to create employee');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <Card>
        <CardHeader title="Create Employee" icon={UserPlus} />
        <CardBody>
          {message && <div className="mb-4 p-3 bg-success-bg text-success border border-success rounded">{message}</div>}
          {error && <div className="mb-4 p-3 bg-danger-bg text-danger border border-danger rounded">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6">
              <Input
                label="Employee ID (Username)"
                name="employeeId"
                placeholder="E.g., EMP-001"
                value={formData.employeeId}
                onChange={handleChange}
                required
              />
              <Input
                label="Full Name"
                name="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
              <Input
                label="Mobile Number"
                name="mobNumber"
                placeholder="+1 234 567 890"
                value={formData.mobNumber}
                onChange={handleChange}
              />
              <Input
                label="Email ID"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              <Select
                label="Designation (Role)"
                name="roleId"
                value={formData.roleId}
                onChange={handleChange}
                options={[{ label: 'Select a Role', value: '' }, ...roles]}
                required
              />
              <Input
                label="Password"
                name="password"
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                id="status"
                name="status"
                checked={formData.status}
                onChange={handleChange}
                className="w-4 h-4 text-primary bg-bg-main border-border rounded focus:ring-primary focus:ring-2"
              />
              <label htmlFor="status" className="font-medium text-text-main">
                Active Employee
              </label>
            </div>

            <div className="flex justify-end" style={{ paddingRight: '4px', paddingBottom: '4px', marginTop: '20px' }}>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Employee'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="mt-8">
        <Card>
          <CardHeader title="Employee List" />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="excel-table">
                <thead>
                  <tr>
                    <th>Emp ID</th>
                    <th>Full Name</th>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Login Password</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.UserID}>
                      <td>{user.Username}</td>
                      <td>{user.FullName}</td>
                      <td>{user.RoleName}</td>
                      <td>{user.Email}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">
                            {visiblePasswords[user.UserID] ? (user.PlainPassword || '—') : '••••••••'}
                          </span>
                          <button
                            onClick={() => setVisiblePasswords(prev => ({ ...prev, [user.UserID]: !prev[user.UserID] }))}
                            className="text-muted hover:text-primary transition-colors"
                            title={visiblePasswords[user.UserID] ? 'Hide' : 'Show'}
                          >
                            {visiblePasswords[user.UserID] ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${user.IsActive ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'}`}>
                          {user.IsActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleEditClick(user)}
                          className="text-primary hover:text-primary-hover p-1 rounded-full hover:bg-primary-bg transition-colors inline-flex justify-center items-center"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan="7" className="py-4 text-center text-text-muted">No employees found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-bg-main rounded-xl shadow-xl w-full max-w-xl mx-4 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-border flex justify-between items-center bg-bg-secondary">
              <h3 className="font-semibold text-text-main text-lg">Edit Employee</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-text-muted hover:text-danger p-1 rounded-full hover:bg-danger-bg transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              {editError && <div className="mb-4 p-3 bg-danger-bg text-danger border border-danger rounded">{editError}</div>}

              <form id="editForm" onSubmit={handleEditSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-6">
                  <Input
                    label="Employee ID (Username)"
                    name="employeeId"
                    value={editFormData.employeeId}
                    onChange={handleEditChange}
                    required
                  />
                  <Input
                    label="Full Name"
                    name="fullName"
                    value={editFormData.fullName}
                    onChange={handleEditChange}
                    required
                  />
                  <Input
                    label="Mobile Number"
                    name="mobNumber"
                    value={editFormData.mobNumber}
                    onChange={handleEditChange}
                  />
                  <Input
                    label="Email ID"
                    name="email"
                    type="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                  />
                  <Select
                    label="Designation (Role)"
                    name="roleId"
                    value={editFormData.roleId}
                    onChange={handleEditChange}
                    options={[{ label: 'Select a Role', value: '' }, ...roles]}
                    required
                  />
                  <Input
                    label="New Password (Optional)"
                    name="password"
                    type="password"
                    placeholder="Leave blank to keep same"
                    value={editFormData.password}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    id="editStatus"
                    name="status"
                    checked={editFormData.status}
                    onChange={handleEditChange}
                    className="w-4 h-4 text-primary bg-bg-main border-border rounded focus:ring-primary focus:ring-2"
                  />
                  <label htmlFor="editStatus" className="font-medium text-text-main">
                    Active Employee
                  </label>
                </div>
              </form>
            </div>
            <div className="p-4 border-t border-border flex justify-end gap-3 bg-bg-secondary">
              <Button type="button" variant="secondary" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button type="submit" form="editForm" variant="primary" disabled={editLoading}>
                {editLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
