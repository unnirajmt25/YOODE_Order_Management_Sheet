import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import {
  ArrowLeft, MessageSquare, Layout,
  FileText, GitCommit, Target, UploadCloud, Download, Send, Globe, CheckCheck
} from 'lucide-react';
import './OrderDetails.css';

export const DesignerOrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, addComment, updateOrderStatus } = useAppContext();

  const [activeTab, setActiveTab] = useState('job-info');
  const [noteText, setNoteText] = useState('');
  const [designerFiles, setDesignerFiles] = useState({ cdr: [], pdf: [], img: [] });

  const handleDesignerUpload = (type, e) => {
    const incoming = Array.from(e.target.files).map(f => ({
      name: f.name,
      size: f.size,
      url: URL.createObjectURL(f),
    }));
    setDesignerFiles(prev => ({ ...prev, [type]: [...prev[type], ...incoming] }));
    e.target.value = '';
  };

  const order = orders.find(o => o.id === id);

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full saas-workspace">
        <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
        <Button onClick={() => navigate('/orders')}><ArrowLeft size={18} /> Back to Dashboard</Button>
      </div>
    );
  }

  const createdDate = order.date
    ? new Date(order.date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
    : 'May 24, 2024 • 10:30 AM';

  const mockImprintSpecs = [
    { baseTrim: "Full Color | Black", location: "Front", method: "Full Color Process" }
  ];
  const mockDimensions = [
    { height: "81.7500", width: "109.2500", fullColor: true }
  ];
  const mockEmployees = [
    { label: "CSR", subtitle: "Customer Service Representative", initials: "CSR", bg: "#DCFCE7", color: "#16A34A" },
    { label: order.assignedToName || "Alex Kim", subtitle: "Graphic Artist", initials: "AK", bg: "#F3E8FF", color: "#7E22CE" }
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

          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/orders')} className="saas-back-btn">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="saas-order-title">Order #{order.id.replace('YD-', '')}</h1>
              <p className="saas-order-subtitle">Created on {createdDate}</p>
            </div>
          </div>

          <div className="saas-tabs">
            <div className={`saas-tab ${activeTab === 'job-info' ? 'active' : ''}`} onClick={() => setActiveTab('job-info')}>
              <Layout size={15} /> Job Info
            </div>
            <div className={`saas-tab ${activeTab === 'files' ? 'active' : ''}`} onClick={() => setActiveTab('files')}>
              <FileText size={15} /> Files
            </div>
            <div className={`saas-tab ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>
              <MessageSquare size={15} /> Notes
            </div>
            <div className={`saas-tab ${activeTab === 'workflow' ? 'active' : ''}`} onClick={() => setActiveTab('workflow')}>
              <GitCommit size={15} /> Workflow
            </div>
          </div>

          {/* Designer action: Send to QA */}
          <button
            className="send-to-qa-btn"
            onClick={() => { updateOrderStatus(id, 'QA Review'); navigate('/orders'); }}
          >
            <Send size={15} /> Send to QA
          </button>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="saas-content">
        <div className="max-w-7xl mx-auto">

          {activeTab === 'job-info' && (
            <div className="job-info-layout">

              <div className="job-info-left">
                <div className="product-image-card">
                  <div className="product-image-main">
                    {order.productImageUrl ? (
                      <img src={order.productImageUrl} alt="Product" />
                    ) : (
                      <img src="/placeholder.png" alt="Placeholder" style={{ opacity: 0.3 }} />
                    )}
                  </div>
                  <div className="product-thumbnails">
                    <div className="product-thumb active">
                      {order.productImageUrl ? (
                        <img src={order.productImageUrl} alt="Front" />
                      ) : (
                        <div className="product-thumb-placeholder product-thumb-dark">FRONT</div>
                      )}
                    </div>
                    <div className="product-thumb">
                      {order.productImageUrl ? (
                        <img src={order.productImageUrl} alt="Side" style={{ opacity: 0.7 }} />
                      ) : (
                        <div className="product-thumb-placeholder product-thumb-dark">SIDE</div>
                      )}
                    </div>
                    <div className="product-thumb product-thumb-dark">
                      <div className="product-thumb-placeholder">BACK</div>
                    </div>
                    <div className="product-thumb product-thumb-darker">
                      <div className="product-thumb-placeholder">FABRIC</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="job-info-right">
                <h2 className="product-title">
                  {order.productName || "Men's Mandarin Collar Set-in Half Sleeve With Zipper Jersey"}
                  {order.productCode && ` - ${order.productCode}`}
                </h2>

                <div className="saas-card">
                  <div className="saas-card-header text-primary">
                    <Target size={18} /> Imprint Specifications
                  </div>
                  <table className="saas-table">
                    <thead>
                      <tr><th>Base | Trim</th><th>Location</th><th>Method</th></tr>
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

                <div className="saas-card">
                  <div className="saas-card-header text-primary">
                    <Layout size={18} /> Dimensions
                  </div>
                  <table className="saas-table">
                    <thead>
                      <tr><th>Height</th><th>Width</th><th>Full Color</th></tr>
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

                <div className="saas-card">
                  <div className="saas-card-header text-slate-700">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    Employees
                  </div>
                  <div className="saas-card-body employees-row">
                    {mockEmployees.map((emp, i) => (
                      <div key={i} className="employee-chip">
                        <div className="employee-avatar" style={{ backgroundColor: emp.bg, color: emp.color }}>{emp.initials}</div>
                        <div>
                          <div className="employee-name">{emp.label}</div>
                          <div className="employee-role">{emp.subtitle}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'files' && (
            <div className="files-layout">

              <div className="saas-card">
                <div className="saas-card-header">
                  <div className="employee-avatar" style={{ backgroundColor: '#DCFCE7', color: '#16A34A', width: 32, height: 32, fontSize: '0.65rem' }}>CSR</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0F172A' }}>CSR / Customer Uploaded Files</div>
                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 400 }}>Files submitted at order entry</div>
                  </div>
                </div>
                <table className="saas-table">
                  <thead>
                    <tr><th>File Name</th><th>Uploaded By</th><th>Date</th><th>Size</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {order.attachments && order.attachments.length > 0 ? (
                      order.attachments.map((file, i) => (
                        <tr key={i}>
                          <td><span className="file-name-cell"><FileText size={15} className="text-slate-400" />{file.name}</span></td>
                          <td>{order.customerName || 'CSR'}</td>
                          <td>{new Date().toLocaleDateString()}</td>
                          <td>2.4 MB</td>
                          <td><button className="file-download-btn"><Download size={13} /> Download</button></td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="5" className="files-empty-row">No files uploaded by CSR yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="saas-card">
                <div className="saas-card-header">
                  <div className="employee-avatar" style={{ backgroundColor: '#F3E8FF', color: '#7E22CE', width: 32, height: 32, fontSize: '0.65rem' }}>AK</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0F172A' }}>Designer Uploaded Files</div>
                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 400 }}>Artwork files uploaded by the assigned designer</div>
                  </div>
                </div>

                <div className="designer-upload-grid">

                  <div className="upload-zone-card upload-zone-cdr">
                    <div className="upload-zone-label">
                      <span className="upload-type-badge badge-cdr">CDR</span>
                      CorelDRAW Files
                      {designerFiles.cdr.length > 0 && <span className="upload-count-badge">{designerFiles.cdr.length}</span>}
                    </div>
                    <label className="upload-dropzone">
                      <input type="file" accept=".cdr" multiple hidden onChange={e => handleDesignerUpload('cdr', e)} />
                      <UploadCloud size={28} />
                      <span className="upload-dropzone-title">Upload CDR</span>
                      <span className="upload-dropzone-hint">Click or drag .cdr file here</span>
                    </label>
                    <div className="upload-file-list">
                      {designerFiles.cdr.length === 0
                        ? <div className="upload-file-empty">No CDR files uploaded</div>
                        : designerFiles.cdr.map((f, i) => (
                          <div key={i} className="upload-file-item">
                            <span className="upload-file-item-name"><FileText size={14} /><span title={f.name}>{f.name}</span></span>
                            <div className="upload-file-item-actions">
                              <span className="upload-file-size">{(f.size / 1024).toFixed(0)} KB</span>
                              <a href={f.url} download={f.name} className="file-download-btn"><Download size={12} /> Download</a>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="upload-zone-card upload-zone-pdf">
                    <div className="upload-zone-label">
                      <span className="upload-type-badge badge-pdf">PDF</span>
                      PDF Documents
                      {designerFiles.pdf.length > 0 && <span className="upload-count-badge">{designerFiles.pdf.length}</span>}
                    </div>
                    <label className="upload-dropzone">
                      <input type="file" accept=".pdf" multiple hidden onChange={e => handleDesignerUpload('pdf', e)} />
                      <UploadCloud size={28} />
                      <span className="upload-dropzone-title">Upload PDF</span>
                      <span className="upload-dropzone-hint">Click or drag .pdf file here</span>
                    </label>
                    <div className="upload-file-list">
                      {designerFiles.pdf.length === 0
                        ? <div className="upload-file-empty">No PDF files uploaded</div>
                        : designerFiles.pdf.map((f, i) => (
                          <div key={i} className="upload-file-item">
                            <span className="upload-file-item-name"><FileText size={14} /><span title={f.name}>{f.name}</span></span>
                            <div className="upload-file-item-actions">
                              <span className="upload-file-size">{(f.size / 1024).toFixed(0)} KB</span>
                              <a href={f.url} download={f.name} className="file-download-btn"><Download size={12} /> Download</a>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="upload-zone-card upload-zone-img">
                    <div className="upload-zone-label">
                      <span className="upload-type-badge badge-img">IMG</span>
                      JPEG / PNG Images
                      {designerFiles.img.length > 0 && <span className="upload-count-badge">{designerFiles.img.length}</span>}
                    </div>
                    <label className="upload-dropzone">
                      <input type="file" accept=".jpg,.jpeg,.png" multiple hidden onChange={e => handleDesignerUpload('img', e)} />
                      <UploadCloud size={28} />
                      <span className="upload-dropzone-title">Upload JPEG / PNG</span>
                      <span className="upload-dropzone-hint">Click or drag image file here</span>
                    </label>
                    <div className="upload-file-list">
                      {designerFiles.img.length === 0
                        ? <div className="upload-file-empty">No image files uploaded</div>
                        : designerFiles.img.map((f, i) => (
                          <div key={i} className="upload-file-item">
                            <span className="upload-file-item-name"><FileText size={14} /><span title={f.name}>{f.name}</span></span>
                            <div className="upload-file-item-actions">
                              <span className="upload-file-size">{(f.size / 1024).toFixed(0)} KB</span>
                              <a href={f.url} download={f.name} className="file-download-btn"><Download size={12} /> Download</a>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {activeTab === 'notes' && (
            <div className="chat-container">
              <div className="chat-header">
                <div className="chat-header-left">
                  <div className="chat-header-icon"><MessageSquare size={20} /></div>
                  <div>
                    <div className="chat-header-title">Communication &amp; Comments</div>
                    <div className="chat-header-subtitle">{(order.comments || []).length} messages</div>
                  </div>
                </div>
              </div>
              <div className="chat-body">
                {(order.comments || []).slice(-4).map((c, i) => {
                  const isSystem = c.author === 'System';
                  const initials = c.author.substring(0, 2).toUpperCase();
                  const ts = new Date(c.timestamp);
                  const dateTime = ts.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })
                    + ' · ' + ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  if (isSystem) {
                    return (
                      <div key={i} className="chat-bubble-system">
                        <div className="chat-bubble-system-icon"><Globe size={16} /></div>
                        <div>
                          <div className="chat-bubble-system-content">{c.text}</div>
                          <div className="chat-bubble-system-time">{dateTime}</div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={i} className="chat-bubble-user">
                      <div>
                        <div className="chat-bubble-user-content">{c.text}</div>
                        <div className="chat-bubble-user-time">{dateTime} <CheckCheck size={12} /></div>
                      </div>
                      <div className="chat-bubble-user-avatar">{initials}</div>
                    </div>
                  );
                })}
                {(!order.comments || order.comments.length === 0) && (
                  <div className="chat-empty"><MessageSquare size={40} /><span>No messages yet. Start the conversation!</span></div>
                )}
              </div>
              <div className="chat-input-bar">
                <input
                  type="text"
                  className="chat-input-field"
                  placeholder="Type your message..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && noteText.trim()) { addComment(order.id, noteText.trim()); setNoteText(''); }
                  }}
                />
                <button
                  className="chat-send-btn"
                  onClick={() => { if (noteText.trim()) { addComment(order.id, noteText.trim()); setNoteText(''); } }}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'workflow' && (
            <div className="saas-card">
              <div className="saas-card-header">Order Movement History</div>
              <table className="saas-table workflow-table">
                <thead>
                  <tr>
                    <th className="wf-th">Status</th>
                    <th className="wf-th">User</th>
                    <th className="wf-th">Date &amp; Time</th>
                    <th className="wf-th">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {mockWorkflowHistory.map((item, i) => (
                    <tr key={i} className="wf-row">
                      <td className="wf-td"><span className="wf-status-badge">{item.status}</span></td>
                      <td className="wf-td"><span className="wf-user">{item.user}</span></td>
                      <td className="wf-td"><span className="wf-date">{item.date}</span></td>
                      <td className="wf-td"><span className="wf-remarks">{item.remarks}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default DesignerOrderDetails;
