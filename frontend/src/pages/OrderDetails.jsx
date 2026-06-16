import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ArrowLeft, MessageSquare, Send, CheckCircle, XCircle, FileBox, ImagePlus } from 'lucide-react';

export const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, currentUser, addComment, uploadProof, updateOrderStatus } = useAppContext();

  const order = orders.find(o => o.id === id);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [newComment, setNewComment] = useState('');
  const chatBodyRef = useRef(null);

  // Auto-scroll to bottom whenever comments change
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [order]);

  const getInitials = (name) => {
    const cleanName = name.split('(')[0].trim();
    if (cleanName === 'System') return 'SY';
    const words = cleanName.split(' ');
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return cleanName.substring(0, 2).toUpperCase();
  };

  const isImageUrl = (url) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return (
      lower.endsWith('.jpeg') ||
      lower.endsWith('.jpg') ||
      lower.endsWith('.gif') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp') ||
      lower.startsWith('blob:')
    );
  };

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
        <Button onClick={() => navigate('/orders')}><ArrowLeft size={18} /> Back to Dashboard</Button>
      </div>
    );
  }

  const handleFileUpload = async (file) => {
    await uploadProof(id, file);
    addComment(id, 'Uploaded new design proof: ' + file.name);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addComment(id, newComment);
    setNewComment('');
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejection.');
      return;
    }
    updateOrderStatus(id, 'Revision Required');
    addComment(id, 'Proof Rejected. Reason: ' + rejectReason);
    setShowRejectInput(false);
    setRejectReason('');
  };

  const cardStatusClass =
    order.status === 'Approved' ? 'border-success' :
    order.status === 'Revision Required' ? 'border-danger' :
    order.status === 'Awaiting Approval' ? 'border-warning' : '';

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto">

      {/* Page header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/orders')} className="p-2">
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-text-main">Order {order.id}</h1>
            <p className="text-sm text-muted mt-1 font-medium">
              {order.category ? '[' + order.category + '] ' : ''}{order.productName}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <span className="bg-warning-bg text-warning text-xs px-3 py-1 rounded-full font-semibold border border-warning/20">
            {order.status}
          </span>
          {currentUser.role && currentUser.role.toUpperCase() === 'QA' && order.status === 'Awaiting Approval' && (
            <div className="flex gap-2">
              {showRejectInput ? (
                <div className="flex gap-2 items-center">
                  <Input
                    placeholder="Reason for revision..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-64"
                  />
                  <Button onClick={handleReject} className="bg-danger text-white">Confirm Reject</Button>
                  <Button variant="ghost" onClick={() => setShowRejectInput(false)}>Cancel</Button>
                </div>
              ) : (
                <>
                  <Button onClick={() => { updateOrderStatus(id, 'Approved'); addComment(id, 'Job approved by QA and sent to CSR.'); }} className="bg-success text-white">
                    <CheckCircle size={18} /> Send to CSR
                  </Button>
                  <Button style={{ backgroundColor: 'var(--danger)', color: 'white', border: 'none' }} onClick={() => setShowRejectInput(true)}>
                    <XCircle size={18} /> Send to Designer
                  </Button>
                </>
              )}
            </div>
          )}
          {currentUser.role && currentUser.role.toUpperCase() !== 'DESIGNER' && currentUser.role.toUpperCase() !== 'QA' && (
            <>
              {order.status === 'Approved' && (
                <Button onClick={() => { updateOrderStatus(id, 'Proof Sent to Customer'); addComment(id, 'Proof document sent to customer for review.'); }} className="bg-primary text-white hover:bg-primary-hover">
                  <Send size={18} /> Send Proof to Customer
                </Button>
              )}
              {order.status === 'Proof Sent to Customer' && (
                <Button onClick={() => { updateOrderStatus(id, 'Completed'); addComment(id, 'Customer approved the proof. Job completed.'); }} className="bg-success text-white">
                  <CheckCircle size={18} /> Customer Approved (Mark Completed)
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 items-stretch">

        {/* ── LEFT COLUMN: Designer's Bin ── */}
        <div className="col-span-1 flex flex-col gap-4">

          {/* Card 1: Product Specifications */}
          <Card className={cardStatusClass}>
            <CardHeader title="Designer's Bin: Order Requirements" icon={FileBox} />
            <CardBody>
              <h3 className="text-sm font-bold text-primary mb-3 border-b border-border pb-2">1. Product Specifications</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Category</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                    {order.category || 'N/A'}
                  </div>
                </div>
                <div className="flex flex-col gap-1 col-span-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Product Name</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                    {order.productName || 'N/A'}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Product Code</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                    {order.productCode || 'N/A'}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Sizes &amp; Quantities</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                    {order.sizes ? order.sizes.map(s => s.size + ' (Qty: ' + s.quantity + ')').join(', ') : ('Size: ' + order.size)}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Color &amp; Sleeve</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                    {order.color}{order.sleeve ? ' | ' + order.sleeve : ''}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Total Quantity</label>
                  <div className="bg-bg-main border border-border p-2 rounded text-xs font-bold text-primary min-h-[36px] flex items-center shadow-sm">
                    {order.sizes ? order.sizes.reduce((acc, curr) => acc + (curr.quantity || 0), 0) : order.quantity} Items
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Card 2: Customer Requirements */}
          <Card>
            <CardBody>
              <h3 className="text-sm font-bold text-primary mb-3 border-b border-border pb-2">2. Customer Requirements</h3>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Written Notes</label>
                <div className="bg-bg-main border border-border p-3 rounded text-xs min-h-[60px] shadow-sm whitespace-pre-wrap">
                  {order.notes || 'No specific written requirements provided.'}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Card 3: Uploaded Assets */}
          <Card>
            <CardBody>
              <h3 className="text-sm font-bold text-primary mb-3 border-b border-border pb-2">3. Uploaded Assets</h3>
              <div className="flex flex-col gap-4">
                {order.attachments && order.attachments.length > 0 ? (
                  <div>
                    <p className="text-[10px] text-muted mb-2 uppercase font-bold tracking-wider">Images &amp; Files</p>
                    <div className="grid grid-cols-2 gap-3">
                      {order.attachments.map((file, i) => (
                        <div key={i} className="border border-border rounded-md overflow-hidden bg-white shadow-sm flex flex-col">
                          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9FAFB', padding: '4px' }}>
                            {isImageUrl(file.url) ? (
                              <img
                                src={file.url}
                                alt={file.name}
                                style={{ width: '100%', height: 'auto', maxHeight: '180px', objectFit: 'contain' }}
                              />
                            ) : (
                              <div style={{ padding: '20px 8px', fontSize: '11px', color: '#6B7280', textAlign: 'center' }}>
                                {file.name}
                              </div>
                            )}
                          </div>
                          <div className="p-2 text-xs truncate bg-bg-card border-t border-border mt-auto" title={file.name}>{file.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted">No additional assets uploaded for this order.</p>
                )}
                <div className="flex justify-center pt-2">
                  <Button className="bg-primary text-white hover:bg-primary-hover text-xs rounded-full px-4 py-1.5 shadow-sm">
                    Download files
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

        </div>

        {/* ── MIDDLE COLUMN: Design Proofs ── */}
        <div className="col-span-1 flex flex-col gap-4">
          <Card className={cardStatusClass + ' h-full flex flex-col'}>
            <CardHeader title="Design Proofs" icon={ImagePlus} />
            <CardBody className="flex flex-col flex-1 p-6 relative">
              <p className="text-sm text-muted mb-6">No proofs uploaded yet.</p>
              <div className="flex-1 flex items-center justify-center text-center">
                <p className="text-sm font-medium text-muted">
                  This order has been accepted by {order.assignedToName || 'another designer'}.
                </p>
              </div>
              <div className="absolute right-6 bottom-24">
                <label className="bg-primary text-white text-xs px-4 py-1.5 rounded-full shadow-sm cursor-pointer hover:bg-primary-hover flex items-center gap-1">
                  Uploaded Art
                  <input type="file" className="hidden" onChange={(e) => { if (e.target.files[0]) handleFileUpload(e.target.files[0]); }} />
                </label>
              </div>
              <div className="mt-auto flex items-center justify-center gap-4 border-t border-border pt-6">
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">jpg/png</button>
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">pdf</button>
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">corel/ai</button>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* ── RIGHT COLUMN: Communication & Comments (Telegram Style) ── */}
        <div className="col-span-1 flex flex-col gap-3">
          <Card className={cardStatusClass + ' flex flex-col'} style={{ height: '520px' }}>

            {/* Chat Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', borderRadius: '8px 8px 0 0', flexShrink: 0 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MessageSquare size={16} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>Communication &amp; Comments</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                  {(order.comments ? order.comments.length : 0)} message{(order.comments ? order.comments.length : 0) !== 1 ? 's' : ''}
                </div>
              </div>
            </div>

            {/* Chat Body */}
            <div
              ref={chatBodyRef}
              style={{ flex: 1, overflowY: 'auto', padding: '12px 12px 8px', background: '#EEF2FF', display: 'flex', flexDirection: 'column', gap: '6px' }}
            >
              {(!order.comments || order.comments.length === 0) && (
                <div style={{ textAlign: 'center', color: '#9CA3AF', fontSize: '12px', marginTop: '40px' }}>
                  No messages yet. Start the conversation!
                </div>
              )}

              {(order.comments || []).map((c, i) => {
                const isMe = c.author === currentUser.name;
                const isSystem = c.author === 'System';
                const initials = getInitials(c.author);
                const timeStr = new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                if (isSystem) {
                  return (
                    <div key={i} style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                      <span style={{ fontSize: '10px', color: '#6B7280', background: 'rgba(255,255,255,0.8)', borderRadius: '20px', padding: '3px 12px' }}>
                        {c.text} &middot; {timeStr}
                      </span>
                    </div>
                  );
                }

                return (
                  <div key={i} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: '7px' }}>
                    {!isMe && (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#8B5CF6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '10px', fontWeight: 700, flexShrink: 0, marginBottom: '2px' }}>
                        {initials}
                      </div>
                    )}
                    <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                      {!isMe && (
                        <span style={{ fontSize: '10px', fontWeight: 700, color: '#8B5CF6', marginBottom: '2px', paddingLeft: '4px' }}>{c.author}</span>
                      )}
                      <div style={{
                        background: isMe ? 'linear-gradient(135deg, #4F46E5, #6366f1)' : '#FFFFFF',
                        color: isMe ? '#fff' : '#111827',
                        borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        padding: '8px 12px 6px',
                        fontSize: '12px',
                        lineHeight: '1.5',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        wordBreak: 'break-word',
                      }}>
                        <p style={{ margin: 0 }}>{c.text}</p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '3px' }}>
                          <span style={{ fontSize: '9px', opacity: isMe ? 0.75 : 0.5 }}>{timeStr}</span>
                          {isMe && (
                            <svg width="14" height="10" viewBox="0 0 14 10" fill="none" style={{ opacity: 0.8 }}>
                              <path d="M1 5L5 9L13 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5 5L9 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input bar */}
            <div style={{ borderTop: '1px solid var(--border)', padding: '10px 12px', background: '#fff', borderRadius: '0 0 8px 8px', flexShrink: 0 }}>
              <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  placeholder="Write a message..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  style={{ flex: 1, border: '1px solid #E5E7EB', borderRadius: '24px', padding: '9px 16px', fontSize: '13px', outline: 'none', background: '#F3F4F6', color: '#111827' }}
                />
                <button
                  type="submit"
                  style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #4F46E5, #6366f1)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, boxShadow: '0 2px 8px rgba(79,70,229,0.4)' }}
                >
                  <Send size={16} color="#fff" />
                </button>
              </form>
            </div>

          </Card>

          {/* Send to QA or Designer depending on role */}
          <div className="flex justify-end gap-3 mt-4">
            {currentUser.role && currentUser.role.toUpperCase() === 'DESIGNER' && (
              <Button
                className="bg-success text-white hover:bg-success-bg font-semibold px-8 py-2.5 rounded shadow-sm"
                onClick={() => {
                  updateOrderStatus(id, 'QA Review');
                  addComment(id, 'Order sent to QA by ' + currentUser.name + '.');
                }}
              >
                Send to QA
              </Button>
            )}
            
            {currentUser.role && currentUser.role.toUpperCase() === 'CSR' && (
              <Button
                className="bg-primary text-white hover:bg-primary-hover font-semibold px-8 py-2.5 rounded shadow-sm"
                onClick={() => {
                  updateOrderStatus(id, 'Assigned to Designer');
                  addComment(id, 'Order sent back to Designer by ' + currentUser.name + ' for changes.');
                }}
              >
                Send to Designer
              </Button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderDetails;
