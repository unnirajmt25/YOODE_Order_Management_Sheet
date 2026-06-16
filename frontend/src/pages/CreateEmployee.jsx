import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { UserPlus } from 'lucide-react';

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
  }, []);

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
                options={[{label: 'Select a Role', value: ''}, ...roles]}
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
            
            <div className="flex items-center gap-2 mt-2">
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

            <div className="flex justify-end mt-4">
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Employee'}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
};
