import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { 
  ArrowLeft, MessageSquare, MoreHorizontal, Layout, 
  FileText, GitCommit, CheckSquare, Target, UploadCloud, Download
} from 'lucide-react';
import './OrderDetails.css';

export const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, currentUser, addComment, uploadProof, updateOrderStatus } = useAppContext();
  
  const [activeTab, setActiveTab] = useState('job-info');
  
  const order = orders.find(o => o.id === id);

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full saas-workspace">
        <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
        <Button onClick={() => navigate('/orders')}><ArrowLeft size={18} /> Back to Dashboard</Button>
      </div>
    );
  }

  const createdDate = order.date ? new Date(order.date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : 'May 24, 2024 • 10:30 AM';

  // --- MOCK DATA ---
  const mockImprintSpecs = [
    { baseTrim: "Full Color | Black", location: "Front", method: "Full Color Process" }
  ];

  const mockDimensions = [
    { height: "81.7500", width: "109.2500", fullColor: true }
  ];

  const mockEmployees = [
    { role: "CSR", title: "Customer Service Representative", name: order.customerName || "Alex Kim", initials: "CSR", bg: "#E0F2FE", color: "#0284C7" },
    { role: "AK", title: "Graphic Artist", name: order.assignedToName || "Sarah", initials: "AK", bg: "#F3E8FF", color: "#7E22CE" }
  ];

  const mockWorkflowHistory = [
    { status: "CSR Created Order", user: "Alex Kim", date: "May 24, 2024, 10:30 AM", remarks: "Initial order entry" },
    { status: "Queue", user: "System", date: "May 24, 2024, 10:35 AM", remarks: "Waiting for assignment" },
    { status: "Assigned to Designer", user: "Alex Kim", date: "May 24, 2024, 11:00 AM", remarks: "Assigned to Sarah" },
    { status: "Design In Progress", user: "Sarah", date: "May 24, 2024, 11:15 AM", remarks: "Started working on artwork" }
  ];

  return (
    <div className="saas-workspace">
      
      {/* HEADER SECTION */}
      <div className="saas-header">
        <div className="saas-header-top">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/orders')} className="p-2 border border-border rounded-md hover:bg-bg-main transition-colors text-text-main">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Order #{order.id.replace('YD-', '')}</h1>
              <p className="text-sm text-slate-500 font-medium">Created on {createdDate}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="saas-tabs">
              <div className={`saas-tab ${activeTab === 'job-info' ? 'active' : ''}`} onClick={() => setActiveTab('job-info')}>
                <Layout size={16} /> Job Info
              </div>
              <div className={`saas-tab ${activeTab === 'files' ? 'active' : ''}`} onClick={() => setActiveTab('files')}>
                <FileText size={16} /> Files
              </div>
              <div className={`saas-tab ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>
                <MessageSquare size={16} /> Notes
              </div>
              <div className={`saas-tab ${activeTab === 'workflow' ? 'active' : ''}`} onClick={() => setActiveTab('workflow')}>
                <GitCommit size={16} /> Workflow
              </div>
            </div>
            
            <button className="p-2 border border-border rounded-md hover:bg-bg-main transition-colors text-text-main ml-4">
              <MoreHorizontal size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="saas-content">
        <div className="max-w-7xl mx-auto">
          
          {activeTab === 'job-info' && (
            <div className="flex flex-col lg:flex-row gap-6">
              
              {/* LEFT COLUMN (40%) */}
              <div className="w-full lg:w-[40%] flex flex-col gap-6">
                <div className="saas-card p-6 flex flex-col items-center">
                  <div className="bg-slate-100 rounded-xl w-full aspect-square flex items-center justify-center mb-4 overflow-hidden group">
                    {order.productImageUrl ? (
                      <img src={order.productImageUrl} alt="Product" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <img src="/placeholder.png" alt="Placeholder" className="w-3/4 h-3/4 object-contain opacity-50 group-hover:scale-110 transition-transform duration-500" />
                    )}
                  </div>
                  <div className="flex gap-3 w-full justify-center">
                    <div className="w-16 h-16 border-2 border-primary rounded-md bg-slate-100 cursor-pointer overflow-hidden">
                       {order.productImageUrl ? <img src={order.productImageUrl} className="w-full h-full object-contain" /> : <div className="w-full h-full bg-slate-200"></div>}
                    </div>
                    <div className="w-16 h-16 border border-border rounded-md bg-slate-100 cursor-pointer overflow-hidden opacity-70 hover:opacity-100 transition-opacity">
                      <div className="w-full h-full bg-slate-300"></div>
                    </div>
                    <div className="w-16 h-16 border border-border rounded-md bg-slate-100 cursor-pointer overflow-hidden opacity-70 hover:opacity-100 transition-opacity">
                      <div className="w-full h-full bg-slate-400"></div>
                    </div>
                    <div className="w-16 h-16 border border-border rounded-md bg-slate-100 cursor-pointer overflow-hidden opacity-70 hover:opacity-100 transition-opacity flex items-center justify-center bg-black">
                      <span className="text-white text-[10px]">Fabric</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN (60%) */}
              <div className="w-full lg:w-[60%] flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">{order.productName || "Men's Mandarin Collar Set-in Half Sleeve With Zipper Jersey"}</h2>
                </div>

                {/* Imprint Specs */}
                <div className="saas-card">
                  <div className="saas-card-header text-primary">
                    <Target size={18} /> Imprint Specifications
                  </div>
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Base | Trim</th>
                        <th>Location</th>
                        <th>Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockImprintSpecs.map((spec, i) => (
                        <tr key={i}>
                          <td className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-black"></div>
                            {spec.baseTrim}
                          </td>
                          <td>{spec.location}</td>
                          <td>{spec.method}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Dimensions */}
                <div className="saas-card">
                  <div className="saas-card-header text-primary">
                    <Layout size={18} /> Dimensions
                  </div>
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Height</th>
                        <th>Width</th>
                        <th>Full Color</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockDimensions.map((dim, i) => (
                        <tr key={i}>
                          <td>{dim.height}</td>
                          <td>{dim.width}</td>
                          <td>
                            <label className="flex items-center gap-2 font-medium">
                              <input type="checkbox" checked={dim.fullColor} readOnly className="w-4 h-4 text-primary rounded" />
                              Full Color
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Employees */}
                <div className="saas-card">
                  <div className="saas-card-header text-slate-700">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    Employees
                  </div>
                  <div className="saas-card-body flex flex-wrap gap-4">
                    {mockEmployees.map((emp, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 border border-border rounded-lg bg-slate-50 min-w-[200px]">
                        <div className="avatar" style={{ backgroundColor: emp.bg, color: emp.color }}>{emp.initials}</div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{emp.role}</div>
                          <div className="text-xs text-slate-500">{emp.title}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'files' && (
            <div className="flex flex-col gap-6">
               <div className="saas-card p-8 border-dashed border-2 border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100 transition-colors">
                 <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                    <UploadCloud size={32} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-900">Upload Artwork Files</h3>
                 <p className="text-slate-500 mt-2 mb-4 max-w-md">Drag and drop your AI, EPS, PDF, JPG, or PNG files here, or click to browse from your computer.</p>
                 <div className="flex gap-3">
                   <Button variant="outline" className="bg-white">Upload CDR</Button>
                   <Button variant="outline" className="bg-white">Upload PDF</Button>
                   <Button variant="outline" className="bg-white">Upload JPEG/PNG</Button>
                 </div>
               </div>

               <div className="saas-card">
                 <div className="saas-card-header">
                   Customer Uploaded Files
                 </div>
                 <table className="saas-table">
                   <thead>
                     <tr>
                       <th>File Name</th>
                       <th>Uploaded By</th>
                       <th>Date</th>
                       <th>Size</th>
                       <th>Action</th>
                     </tr>
                   </thead>
                   <tbody>
                     {order.attachments && order.attachments.length > 0 ? (
                       order.attachments.map((file, i) => (
                         <tr key={i}>
                           <td className="font-medium text-slate-900 flex items-center gap-2"><FileText size={16} className="text-slate-400" /> {file.name}</td>
                           <td>{order.customerName || 'Customer'}</td>
                           <td>{new Date().toLocaleDateString()}</td>
                           <td>2.4 MB</td>
                           <td>
                             <button className="text-primary hover:underline flex items-center gap-1 text-sm font-medium"><Download size={14} /> Download</button>
                           </td>
                         </tr>
                       ))
                     ) : (
                       <tr><td colSpan="5" className="text-center py-8 text-slate-500">No customer files uploaded.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="saas-card h-[600px] flex flex-col">
              <div className="saas-card-header">Activity &amp; Notes</div>
              <div className="flex-1 p-6 overflow-y-auto bg-slate-50 flex flex-col gap-4">
                {(order.comments || []).map((c, i) => (
                  <div key={i} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm max-w-[80%]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">{c.author.substring(0,2).toUpperCase()}</div>
                      <span className="font-bold text-sm text-slate-900">{c.author}</span>
                      <span className="text-xs text-slate-500">{new Date(c.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-slate-700">{c.text}</p>
                  </div>
                ))}
                {(!order.comments || order.comments.length === 0) && (
                  <div className="text-center text-slate-500 mt-10">No notes yet.</div>
                )}
              </div>
              <div className="p-4 border-t border-slate-200 bg-white">
                <div className="flex gap-3">
                  <input type="text" placeholder="Add a note..." className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary" />
                  <Button className="bg-primary text-white">Post Note</Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'workflow' && (
            <div className="saas-card">
              <div className="saas-card-header">Order Movement History</div>
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>User</th>
                    <th>Date &amp; Time</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {mockWorkflowHistory.map((item, i) => (
                    <tr key={i}>
                      <td>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                          {item.status}
                        </span>
                      </td>
                      <td className="font-medium text-slate-900">{item.user}</td>
                      <td className="text-slate-500">{item.date}</td>
                      <td className="text-slate-600">{item.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

      {/* STICKY BOTTOM ACTION BAR */}
      <div className="saas-action-bar">
        <Button variant="ghost" className="text-slate-600 font-medium">Save Draft</Button>
        <Button variant="outline" className="text-slate-700 border-slate-300 font-medium">Hold Job</Button>
        <Button variant="outline" className="text-slate-700 border-slate-300 font-medium">Request Clarification</Button>
        <Button variant="outline" className="text-primary border-primary bg-blue-50 font-medium">Upload Artwork</Button>
        <Button className="bg-primary text-white px-8 font-semibold shadow-md hover:bg-primary-hover hover:shadow-lg transition-all" onClick={() => { updateOrderStatus(id, 'QA Review'); navigate('/orders'); }}>SEND TO QA</Button>
      </div>

    </div>
  );
};

export default OrderDetails;
