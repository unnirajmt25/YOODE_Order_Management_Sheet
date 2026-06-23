import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { FileClock, CheckCircle, Clock, XCircle, LayoutList } from 'lucide-react';
import './Dashboard.css';

export const Dashboard = () => {
  const { currentUser, orders } = useAppContext();
  const [filterDate, setFilterDate] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const observerTarget = useRef(null);

  // Reset visible count when filter changes
  useEffect(() => {
    setVisibleCount(20);
  }, [filterDate]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setVisibleCount(prev => prev + 20);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [observerTarget]);

  const isDesigner = currentUser.role?.toUpperCase() === 'DESIGNER';
  const isQA = currentUser.role?.toUpperCase() === 'QA';

  // If the user is a designer, only show their own assigned jobs across the dashboard
  const dashboardOrders = isDesigner
    ? orders.filter(o => String(o.assignedTo) === String(currentUser.formattedId))
    : orders;

  const pendingCount = dashboardOrders.filter(o => ['Assigned to Designer', 'Revision Required'].includes(o.status)).length;
  const reviewCount = dashboardOrders.filter(o => o.status === 'QA Review').length;
  const approvedCount = dashboardOrders.filter(o => ['Approved', 'Proof Sent to Customer'].includes(o.status)).length;

  // QA-specific counts
  const qaTotalCount = dashboardOrders.length;
  const qaRejectCount = dashboardOrders.filter(o => o.status === 'Rejected').length;

  const filteredOrders = dashboardOrders.filter(o => {
    if (!filterDate) return true;
    try {
      // Normalize dates to YYYY-MM-DD for comparison
      const d = new Date(o.date);
      const oDate = d.toISOString().split('T')[0];
      return oDate === filterDate;
    } catch (e) {
      return false;
    }
  });

  const finalVisibleCount = isDesigner ? 3 : visibleCount;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Welcome back, {currentUser.name.split(' ')[0]}</h1>
        <p className="text-muted">Here is an overview of your recent activity.</p>
      </div>

      {isQA ? (
        <div className="grid grid-cols-4 gap-6 mb-6">
          <Card style={{ borderLeft: '4px solid #94A3B8', backgroundColor: '#F8FAFC' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-full shadow-sm" style={{ color: '#94A3B8' }}>
                <LayoutList size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">Total</p>
                <h3 className="text-2xl font-bold">{qaTotalCount}</h3>
              </div>
            </CardBody>
          </Card>

          <Card style={{ borderLeft: '4px solid var(--primary)', backgroundColor: 'var(--primary-light)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-primary rounded-full shadow-sm">
                <FileClock size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">QA Review</p>
                <h3 className="text-2xl font-bold">{reviewCount}</h3>
              </div>
            </CardBody>
          </Card>

          <Card style={{ borderLeft: '4px solid var(--success)', backgroundColor: 'var(--success-bg)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-success rounded-full shadow-sm">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">Approved</p>
                <h3 className="text-2xl font-bold">{approvedCount}</h3>
              </div>
            </CardBody>
          </Card>

          <Card style={{ borderLeft: '4px solid var(--danger)', backgroundColor: 'var(--danger-bg)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-danger rounded-full shadow-sm">
                <XCircle size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">Reject</p>
                <h3 className="text-2xl font-bold">{qaRejectCount}</h3>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6 mb-6">
          <Card style={{ borderLeft: '4px solid var(--warning)', backgroundColor: 'var(--warning-bg)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-warning rounded-full shadow-sm">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">In Design</p>
                <h3 className="text-2xl font-bold">{pendingCount}</h3>
              </div>
            </CardBody>
          </Card>

          <Card style={{ borderLeft: '4px solid var(--primary)', backgroundColor: 'var(--primary-light)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-primary rounded-full shadow-sm">
                <FileClock size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">QA Review</p>
                <h3 className="text-2xl font-bold">{reviewCount}</h3>
              </div>
            </CardBody>
          </Card>

          <Card style={{ borderLeft: '4px solid var(--success)', backgroundColor: 'var(--success-bg)' }}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-white text-success rounded-full shadow-sm">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-muted text-sm font-medium">Approved / Sent</p>
                <h3 className="text-2xl font-bold">{approvedCount}</h3>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader 
          title="Recent Orders" 
          action={
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted">Date Search:</span>
              <input 
                type="date" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="text-sm border border-border rounded-md px-3 py-1.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {filterDate && (
                <button 
                  onClick={() => setFilterDate('')}
                  className="text-xs text-muted hover:text-danger underline"
                >
                  Clear
                </button>
              )}
            </div>
          }
        />
        <CardBody>
          <div className="overflow-x-auto border border-border rounded-sm">
            <table className="excel-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
            </thead>
            <tbody>
              {filteredOrders.slice(0, finalVisibleCount).map(order => (
                <tr key={order.id} className="transition-colors">
                  <td className="font-medium whitespace-nowrap">{order.id}</td>
                  <td>
                    <div className="font-medium">{order.productName}</div>
                    <div className="text-xs text-muted">
                      {order.sizes && order.sizes.length > 0 
                        ? order.sizes.map(s => `${s.size} (${s.quantity})`).join(', ') 
                        : (order.size ? order.size : 'No Size')} 
                      {' • '}{order.color || 'No Color'} 
                      {' • Qty: '}{order.sizes && order.sizes.length > 0 
                        ? order.sizes.reduce((acc, curr) => acc + (curr.quantity || 0), 0) 
                        : (order.quantity || '0')}
                    </div>
                  </td>
                  <td>
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-xs text-muted">{order.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${
                      ['Approved', 'Proof Sent to Customer'].includes(order.status) ? 'badge-success' : 
                      ['Assigned to Designer', 'Revision Required'].includes(order.status) ? 'badge-pending' : 'badge-primary'
                    }`}>
                      {order.status}
                    </span>
                    {order.assignedToName && (
                      <div className="text-xs text-muted mt-1">Assigned: {order.assignedToName}</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    {order.date ? new Date(order.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {filteredOrders.length > visibleCount && (
            <div ref={observerTarget} className="flex justify-center py-4">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          {filteredOrders.length === 0 && (
            <div className="text-center py-10 flex flex-col items-center gap-2">
              <Clock className="text-muted/50" size={48} />
              <p className="text-muted font-medium">No orders found for the selected date.</p>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
