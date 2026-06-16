import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ListTodo, Search, Eye, Check, MapPin, CheckCircle2, Clock, Trash2 } from 'lucide-react';

export const OrderList = () => {
  const { orders, currentUser, pullNextJob, holdOrder } = useAppContext();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');

  const handleDeleteOrder = async (id) => {
    if (window.confirm(`Are you sure you want to permanently delete order ${id}? This cannot be undone.`)) {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/orders/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          window.location.reload();
        } else {
          const data = await res.json();
          alert(data.error || 'Failed to delete order');
        }
      } catch (err) {
        alert('Network error while deleting order');
      }
    }
  };
  const [activeTab, setActiveTab] = useState('Today New Job'); 
  const [visibleCount, setVisibleCount] = useState(20);
  const observerTarget = useRef(null);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(20);
  }, [searchTerm, activeTab]);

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
  
  // Hold Modal state
  const [holdModalOpen, setHoldModalOpen] = useState(false);
  const [holdReason, setHoldReason] = useState('');
  const [holdOrderId, setHoldOrderId] = useState(null);

  const unassignedCount = orders.filter(o => !o.assignedTo && o.status === 'Assigned to Designer').length;

  const handleTrack = (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;
    const order = orders.find(o => o.id.toLowerCase() === trackingId.trim().toLowerCase());
    if (order) {
      setTrackedOrder(order);
      setTrackError('');
    } else {
      setTrackedOrder(null);
      setTrackError('Order not found. Please check the Order ID and try again.');
    }
  };

  let filteredOrders = orders.filter(o => {
    const idMatch = o.id ? o.id.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    const customerMatch = o.customerName ? o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    const productMatch = o.productName ? o.productName.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    return idMatch || customerMatch || productMatch;
  });

  if (currentUser.role?.toUpperCase() === 'DESIGNER') {
    if (activeTab === 'Today New Job') {
      filteredOrders = filteredOrders.filter(o => String(o.assignedTo) === String(currentUser.formattedId) && o.status === 'Assigned to Designer');
    } else if (activeTab === 'Assign Jobs') {
      filteredOrders = filteredOrders.filter(o => String(o.assignedTo) === String(currentUser.formattedId) && o.status === 'Revision Required');
    } else if (activeTab === 'Hold Jobs') {
      filteredOrders = filteredOrders.filter(o => String(o.assignedTo) === String(currentUser.formattedId) && o.status === 'On Hold');
    }
  }

  // Sort strictly by Order ID ascending (extracting numbers if possible) to meet the requirement:
  // "sent to the designer queue in the order of the work ID"
  filteredOrders.sort((a, b) => {
    const numA = parseInt(a.id.replace(/\D/g, ''));
    const numB = parseInt(b.id.replace(/\D/g, ''));
    if (!isNaN(numA) && !isNaN(numB) && numA !== numB) {
      return numA - numB;
    }
    // Fallback to alphabetical if IDs don't have numbers
    return a.id.localeCompare(b.id);
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {currentUser.role?.toUpperCase() === 'QA' ? 'QA Dashboard' : currentUser.role?.toUpperCase() === 'DESIGNER' ? 'Designer Workspace' : 'Order Management'}
          </h1>
          <p className="text-muted">Manage and track your orders.</p>
        </div>
      </div>

      {/* Tracking Widget (Hidden for Designers) */}
      {currentUser.role?.toUpperCase() !== 'DESIGNER' && (
        <Card>
        <CardHeader title="Track Order" icon={MapPin} />
        <CardBody>
          <form onSubmit={handleTrack} className="flex gap-4 mb-2">
            <div className="flex-1 max-w-md">
              <Input 
                placeholder="Enter Order ID to track (e.g., ORD-001)" 
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
            </div>
            <Button type="submit" variant="primary">Track</Button>
          </form>

          {trackError && <div className="text-danger text-sm">{trackError}</div>}
          
          {trackedOrder && (
            <div className="bg-bg-main p-6 rounded-lg border border-border mt-6">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-lg font-bold">Order {trackedOrder.id}</h3>
                  <p className="text-muted text-sm">{trackedOrder.productName}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  ['Approved', 'Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? 'bg-success/20 text-success' : 
                  ['Assigned to Designer', 'Revision Required'].includes(trackedOrder.status) ? 'bg-primary/20 text-primary' : 'bg-pending/20 text-pending'
                }`}>
                  {trackedOrder.status}
                </div>
              </div>

              <div className="relative">
                {/* Horizontal line for stepper */}
                <div className="absolute top-1/2 left-0 w-full h-1 bg-border -translate-y-1/2 rounded"></div>
                <div className="relative flex justify-between">
                  {/* Step 1: Received */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className="w-8 h-8 rounded-full bg-success text-white flex items-center justify-center">
                      <CheckCircle2 size={16} />
                    </div>
                    <span className="text-xs font-semibold">Received</span>
                  </div>
                  
                  {/* Step 2: In Design */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      ['Assigned to Designer', 'Revision Required'].includes(trackedOrder.status) ? 'bg-primary text-white ring-4 ring-primary/20' : 
                      ['QA Review', 'Approved', 'Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? 'bg-success text-white' : 'bg-border text-muted'
                    }`}>
                      {['QA Review', 'Approved', 'Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <span className="text-xs font-semibold">In Design</span>
                  </div>

                  {/* Step 3: QA Review */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      trackedOrder.status === 'QA Review' ? 'bg-pending text-white ring-4 ring-pending/20' : 
                      ['Approved', 'Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? 'bg-success text-white' : 'bg-border text-muted'
                    }`}>
                      {['Approved', 'Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <span className="text-xs font-semibold">QA Review</span>
                  </div>

                  {/* Step 4: Approved */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      trackedOrder.status === 'Approved' ? 'bg-success text-white ring-4 ring-success/20' : 
                      ['Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? 'bg-success text-white' : 'bg-border text-muted'
                    }`}>
                      {['Proof Sent to Customer', 'Completed'].includes(trackedOrder.status) ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <span className="text-xs font-semibold">Approved</span>
                  </div>

                  {/* Step 5: Sent */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      trackedOrder.status === 'Proof Sent to Customer' ? 'bg-success text-white ring-4 ring-success/20' : 
                      trackedOrder.status === 'Completed' ? 'bg-success text-white' : 'bg-border text-muted'
                    }`}>
                      {trackedOrder.status === 'Completed' ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <span className="text-xs font-semibold">Sent</span>
                  </div>

                  {/* Step 6: Completed */}
                  <div className="flex flex-col items-center gap-2 bg-bg-main px-2 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      trackedOrder.status === 'Completed' ? 'bg-success text-white ring-4 ring-success/20' : 'bg-border text-muted'
                    }`}>
                      {trackedOrder.status === 'Completed' ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    </div>
                    <span className="text-xs font-semibold">Completed</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
      )}

      {currentUser.role?.toUpperCase() === 'DESIGNER' && (
        <Card>
          <CardBody className="flex items-center justify-between p-6">
            <div className="flex items-center gap-6">
            <Button 
              className={`py-3 px-8 font-semibold flex flex-col items-center gap-1 rounded-lg ${
                unassignedCount > 0 
                  ? 'bg-primary text-white border-2 border-black hover:bg-primary-hover' 
                  : 'bg-gray-100 text-muted border-2 border-gray-300'
              }`}
              disabled={unassignedCount === 0}
              onClick={async () => {
                const job = await pullNextJob();
                if (job) {
                  setActiveTab('Today New Job');
                } else {
                  alert('No new jobs in the queue!');
                }
              }}
            >
              <span className="text-base">Get New Job</span>
              <span className={`text-xs font-normal ${unassignedCount > 0 ? 'text-white/80' : 'text-muted'}`}>
                {unassignedCount} Jobs in queue
              </span>
            </Button>
          </div>
          <div>
            <Button 
              className="bg-red-400/80 text-white hover:bg-red-500 px-6 py-2 rounded shadow-sm font-semibold"
              onClick={() => setActiveTab('Hold Jobs')}
            >
              Hold Jobs
            </Button>
          </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader 
          title={
            currentUser.role?.toUpperCase() === 'DESIGNER' ? (
              <div className="flex gap-4 items-center">
                <button 
                  onClick={() => setActiveTab('Today New Job')}
                  className={`text-sm font-semibold transition-colors pb-1 border-b-2 ${activeTab === 'Today New Job' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text-main'}`}
                >
                  Today New Job
                </button>
                <button 
                  onClick={() => setActiveTab('Assign Jobs')}
                  className={`text-sm font-semibold transition-colors pb-1 border-b-2 ${activeTab === 'Assign Jobs' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text-main'}`}
                >
                  Assign Jobs
                </button>
              </div>
            ) : "Order Management"
          } 
          icon={ListTodo} 
          action={
            <div className="w-64">
              <Input 
                placeholder="Search orders..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          }
        />
        <CardBody>
          <div className="overflow-x-auto border border-border rounded-sm">
            <table className="excel-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-center">Actions</th>
                </tr>
            </thead>
            <tbody>
              {filteredOrders.slice(0, visibleCount).map(order => (
                <tr key={order.id} className="transition-colors">
                  <td className="font-medium whitespace-nowrap">{order.id}</td>
                  <td>
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-xs text-muted">{order.email}</div>
                  </td>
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
                  <td className="text-center">
                    <div className="flex gap-2 justify-center">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/orders/${order.id}`)} className="h-7 text-xs px-2">
                        <Eye size={14} className="mr-1 inline" /> View
                      </Button>
                      {currentUser.role?.toUpperCase() === 'DESIGNER' && order.assignedTo === currentUser.formattedId && order.status !== 'On Hold' && (
                        <Button variant="outline" size="sm" className="h-7 text-xs px-2 border-red-200 text-red-500 hover:bg-red-50" onClick={() => {
                          setHoldOrderId(order.id);
                          setHoldModalOpen(true);
                        }}>
                          Hold
                        </Button>
                      )}
                      {currentUser.role?.toUpperCase() === 'ADMIN' && (
                        <Button variant="outline" size="sm" className="h-7 text-xs px-2 border-red-200 text-red-500 hover:bg-red-50" onClick={() => handleDeleteOrder(order.id)}>
                          <Trash2 size={14} className="mr-1 inline" /> Delete
                        </Button>
                      )}
                    </div>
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
            <div className="text-center py-12 text-muted">
              No orders found matching your search.
            </div>
          )}
        </CardBody>
      </Card>

      {/* Hold Reason Modal */}
      {holdModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Hold Order</h3>
            <p className="text-sm text-muted mb-4">Please provide a reason for placing order {holdOrderId} on hold.</p>
            <textarea
              className="w-full border border-border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-4"
              rows={4}
              placeholder="Reason for holding..."
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setHoldModalOpen(false); setHoldReason(''); }}>
                Cancel
              </Button>
              <Button 
                className="bg-red-500 text-white hover:bg-red-600"
                onClick={() => {
                  if (holdReason.trim()) {
                    holdOrder(holdOrderId, holdReason);
                    setHoldModalOpen(false);
                    setHoldReason('');
                    setActiveTab('Hold Jobs');
                  }
                }}
              >
                Submit & Hold
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
