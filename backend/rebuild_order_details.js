const fs = require('fs');

const content = `import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { FileUpload } from '../components/ui/FileUpload';
import { ArrowLeft, MessageSquare, Image as ImageIcon, Send, CheckCircle, XCircle, Mic, Play, FileBox, ImagePlus } from 'lucide-react';

export const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, currentUser, addComment, uploadProof, updateOrderStatus } = useAppContext();
  
  const order = orders.find(o => o.id === id);
  const [commentText, setCommentText] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [newComment, setNewComment] = useState('');

  const getInitials = (name) => {
    const cleanName = name.split('(')[0].trim();
    if (cleanName === 'System') return 'SY';
    const words = cleanName.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return cleanName.substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return \`hsl(\${hue}, 70%, 50%)\`;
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
    addComment(id, \`Uploaded new design proof: \${file.name}\`);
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
    addComment(id, \`Proof Rejected. Reason: \${rejectReason}\`);
    setShowRejectInput(false);
    setRejectReason('');
  };

  const cardStatusClass = 
    order.status === 'Approved' ? 'border-success' : 
    order.status === 'Revision Required' ? 'border-danger' : 
    order.status === 'Awaiting Approval' ? 'border-warning' : '';

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/orders')} className="p-2">
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-text-main flex items-center gap-3">
              Order {order.id}
            </h1>
            <p className="text-sm text-muted mt-1 font-medium">{order.category ? \`[\${order.category}] \` : ''}{order.productName}</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <span className="bg-warning-bg text-warning text-xs px-3 py-1 rounded-full font-semibold border border-warning/20">
            {order.status}
          </span>
          {currentUser.role?.toUpperCase() === 'QA' && order.status === 'Awaiting Approval' && (
            <div className="flex gap-2">
              {showRejectInput ? (
                <div className="flex gap-2 items-center">
                  <Input 
                    placeholder="Reason for revision..." 
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-64"
                  />
                  <Button onClick={handleReject} className="bg-danger text-white hover:bg-danger-bg hover:text-danger">
                    Confirm Reject
                  </Button>
                  <Button variant="ghost" onClick={() => setShowRejectInput(false)}>Cancel</Button>
                </div>
              ) : (
                <>
                  <Button onClick={() => { 
                    updateOrderStatus(id, 'Approved'); 
                    addComment(id, \`Proof Approved by QA! Sent to CSR.\`); 
                  }} className="bg-success text-white hover:bg-success-bg hover:text-success">
                    <CheckCircle size={18} /> Approve
                  </Button>
                  <Button 
                    className="hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: 'var(--danger)', color: 'white', border: 'none' }}
                    onClick={() => setShowRejectInput(true)}
                  >
                    <XCircle size={18} /> Request Revision
                  </Button>
                </>
              )}
            </div>
          )}
          {currentUser.role?.toUpperCase() !== 'DESIGNER' && currentUser.role?.toUpperCase() !== 'QA' && order.status === 'Approved' && (
            <Button onClick={() => { 
              updateOrderStatus(id, 'Proof Sent to Customer'); 
              addComment(id, \`Proof document sent to customer for review.\`); 
            }} className="bg-primary text-white hover:bg-primary-hover">
              <Send size={18} /> Send Proof to Customer
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 items-stretch">
        
        {/* LEFT COLUMN: Designer's Bin */}
        <div className="col-span-1 flex flex-col gap-4">
          <Card className={cardStatusClass + ' h-full flex flex-col'}>
            <CardHeader title="Designer's Bin: Order Requirements" icon={FileBox} />
            <CardBody className="flex flex-col flex-1">
              
              {/* Product Info Group */}
              <div className="mb-6">
                <h3 className="text-sm font-bold text-primary mb-4 border-b border-border pb-2">1. Product Specifications</h3>
                <div className="bg-bg-main p-4 rounded-lg border border-border grid grid-cols-2 gap-3">
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Category</label>
                    <div className="bg-white border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                      {order.category || 'N/A'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 col-span-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Product Name</label>
                    <div className="bg-white border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                      {order.productName || 'N/A'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Product Code</label>
                    <div className="bg-white border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                      {order.productCode || 'N/A'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 col-span-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Sizes & Quantities</label>
                    <div className="bg-white border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm whitespace-pre-wrap">
                      {order.sizes ? order.sizes.map(s => \`\${s.size} (Qty: \${s.quantity})\`).join(', ') : \`Size: \${order.size}\`}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Color & Sleeve</label>
                    <div className="bg-white border border-border p-2 rounded text-xs min-h-[36px] flex items-center shadow-sm">
                      {order.color}{order.sleeve ? \` | \${order.sleeve}\` : ''}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Total Quantity</label>
                    <div className="bg-white border border-border p-2 rounded text-xs font-bold text-primary min-h-[36px] flex items-center shadow-sm">
                      {order.sizes ? order.sizes.reduce((acc, curr) => acc + (curr.quantity || 0), 0) : order.quantity} Items
                    </div>
                  </div>

                </div>
              </div>

              {/* Customer Requirements Group */}
              <div className="mb-6">
                <h3 className="text-sm font-bold text-primary mb-4 border-b border-border pb-2">2. Customer Requirements</h3>
                <div className="bg-bg-main p-4 rounded-lg border border-border">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Written Notes</label>
                    <div className="bg-white border border-border p-3 rounded text-xs min-h-[60px] shadow-sm whitespace-pre-wrap">
                      {order.notes || 'No specific written requirements provided.'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assets & Files Group */}
              <div className="bg-bg-main p-4 rounded-lg border border-border flex-1 flex flex-col">
                <h3 className="text-sm font-bold text-primary mb-3 border-b border-border pb-2">3. Uploaded Assets</h3>
                <div className="flex flex-col gap-4 flex-1">
                  {order.attachments && order.attachments.length > 0 && (
                    <div>
                      <p className="text-[10px] text-muted mb-2 uppercase font-bold tracking-wider">Images & Files</p>
                      <div className="grid grid-cols-2 gap-3">
                        {order.attachments.map((file, i) => (
                          <div key={i} className="border border-border rounded-md overflow-hidden bg-white shadow-sm">
                             {file.url.match(/\\.(jpeg|jpg|gif|png|webp)$/i) || file.url.startsWith('blob:') ? (
                               <img src={file.url} alt={file.name} className="w-full h-24 object-cover" />
                             ) : (
                               <div className="w-full h-24 flex items-center justify-center text-xs text-muted p-2 text-center">
                                 {file.name}
                               </div>
                             )}
                             <div className="p-2 text-xs truncate bg-bg-card border-t border-border" title={file.name}>{file.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {(!order.attachments || order.attachments.length === 0) && !order.voiceNote && (
                    <p className="text-xs text-muted">No additional assets uploaded for this order.</p>
                  )}

                  <div className="mt-auto pt-4 self-end">
                    <Button className="bg-primary text-white hover:bg-primary-hover text-xs rounded-full px-4 py-1.5 shadow-sm">
                      Download files
                    </Button>
                  </div>
                </div>
              </div>

            </CardBody>
          </Card>
        </div>

        {/* MIDDLE COLUMN: Design Proofs */}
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
                <span className="bg-primary text-white text-xs px-4 py-1.5 rounded-full shadow-sm cursor-pointer hover:bg-primary-hover">
                  Uploaded Art
                </span>
              </div>

              <div className="mt-auto flex items-center justify-center gap-4 border-t border-border pt-6">
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">jpg/png</button>
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">pdf</button>
                <button className="border border-border bg-white text-xs font-semibold px-5 py-1.5 rounded-full shadow-sm hover:shadow transition-shadow">corel/ai</button>
              </div>

            </CardBody>
          </Card>
        </div>

        {/* RIGHT COLUMN: Communication & Comments */}
        <div className="col-span-1 flex flex-col gap-4">
          <Card className={cardStatusClass + ' h-full flex flex-col'}>
            <CardHeader title="Communication & Comments" icon={MessageSquare} />
            <CardBody className="flex flex-col flex-1 relative p-0">
              
              <div className="flex flex-col gap-4 p-4 overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
                {[...(order.comments || [])].reverse().map(c => (
                  <div key={c.id} className="bg-white border border-border shadow-sm rounded-lg p-4 flex items-start gap-4">
                    <div 
                      className="flex items-center justify-center text-white font-semibold text-sm rounded-full shrink-0"
                      style={{ 
                        backgroundColor: '#8B5CF6', 
                        width: '40px', 
                        height: '40px',
                      }}
                    >
                      {getInitials(c.author)}
                    </div>
                    
                    <div className="flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-text-main">{c.author}</span>
                            {c.author !== 'System' && (
                              <span className="text-primary text-xs font-semibold">Internal</span>
                            )}
                          </div>
                          <span className="text-[10px] text-muted">{new Date(c.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="border border-border rounded flex flex-col gap-0.5 px-1 py-1 text-muted cursor-pointer hover:bg-gray-50">
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                          <div className="w-1 h-1 bg-muted rounded-full"></div>
                        </div>
                      </div>
                      <p className="text-sm mt-1">{c.text}</p>
                    </div>
                  </div>
                ))}
                
                {(!order.comments || order.comments.length === 0) && (
                  <p className="text-sm text-muted">No comments yet.</p>
                )}
              </div>

              <div className="absolute bottom-0 left-0 w-full bg-white p-3 border-t border-border mt-auto">
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <Input 
                    placeholder="Type a comment..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 rounded-full bg-bg-main border-transparent text-sm"
                  />
                  <Button type="submit" className="bg-primary text-white rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0">
                    <Send size={16} />
                  </Button>
                </form>
              </div>
            </CardBody>
          </Card>

          {/* Bottom Right Send to QA button */}
          <div className="mt-4 flex justify-end">
            <Button 
              className="bg-success text-white hover:bg-success-bg font-semibold px-8 py-2.5 rounded shadow-sm"
              onClick={() => {
                updateOrderStatus(id, 'QA Review');
                addComment(id, \`Order sent to QA by \${currentUser.name}.\`);
              }}
            >
              Send to QA
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderDetails;
`;

fs.writeFileSync('../frontend/src/pages/OrderDetails.jsx', content);
console.log('OrderDetails.jsx completely repaired!');
