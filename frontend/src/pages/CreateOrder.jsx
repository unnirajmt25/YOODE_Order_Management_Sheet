import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { FileUpload } from '../components/ui/FileUpload';
import { Package, User, FileText, ClipboardList, Mic, Play, X, Plus, Square, Trash2 } from 'lucide-react';

const PRODUCT_NAMES = [
  "Men's Crew Neck Set-in Half Sleeve Jersey",
  "Men's Crew Neck Set-in Full Sleeve Jersey",
  "Men's Crew Neck Raglan Half Sleeve Jersey",
  "Men's Crew Neck Raglan Full Sleeve Jersey",
  "Men's V-Neck Set-in Half Sleeve Jersey",
  "Men's V-Neck Set-in Full Sleeve Jersey",
  "Men's V-Neck Raglan Half Sleeve Jersey",
  "Men's V-Neck Raglan Full Sleeve Jersey",
  "Men's Mandarin Collar Set-in Half Sleeve Jersey",
  "Men's Mandarin Collar Set-in Full Sleeve Jersey",
  "Men's Mandarin Collar Raglan Half Sleeve Jersey",
  "Men's Mandarin Collar Raglan Full Sleeve Jersey",
  "Men's Mandarin Collar Set-in Half Sleeve Jersey With Buttons",
  "Men's Mandarin Collar Set-in Full Sleeve Jersey With Buttons",
  "Men's Mandarin Collar Raglan Half Sleeve Jersey With Buttons",
  "Men's Mandarin Collar Raglan Full Sleeve Jersey With Buttons",
  "Men's Mandarin Collar Set-in Half Sleeve With Zipper Jersey",
  "Men's Mandarin Collar Set-in Full Sleeve With Zipper Jersey",
  "Men's Mandarin Collar Raglan Half Sleeve With Zipper Jersey",
  "Men's Mandarin Collar Raglan Full Sleeve With Zipper Jersey",
  "Men's Mandarin Collar Set-in Half Sleeve With YKK Zipper Jersey",
  "Men's Mandarin Collar Set-in Full Sleeve With YKK Zipper Jersey",
  "Men's Mandarin Collar Raglan Half Sleeve With YKK Zipper Jersey",
  "Men's Mandarin Collar Raglan Full Sleeve With YKK Zipper Jersey",
  "Men's Polo Set-in Half Sleeve Jersey",
  "Men's Polo Set-in Full Sleeve Jersey",
  "Men's Polo Raglan Half Sleeve Jersey",
  "Men's Polo Raglan Full Sleeve Jersey",
  "Men's Polo Self Collar With Stand Set-in Half Sleeve Jersey",
  "Men's Polo Self Collar With Stand Set-in Full Sleeve Jersey",
  "Men's Polo Self Collar With Stand Raglan Half Sleeve Jersey",
  "Men's Polo Self Collar With Stand Raglan Full Sleeve Jersey",
  "Men's Polo V-Neck Set-in Half Sleeve Jersey",
  "Men's Polo V-Neck Set-in Full Sleeve Jersey",
  "Men's Polo V-Neck Raglan Half Sleeve Jersey",
  "Men's Polo V-Neck Raglan Full Sleeve Jersey",
  "Men's Polo Set-in Half Sleeve With Zipper Jersey",
  "Men's Polo Set-in Full Sleeve With Zipper Jersey",
  "Men's Polo Raglan Half Sleeve With Zipper Jersey",
  "Men's Polo Raglan Full Sleeve With Zipper Jersey",
  "Men's Polo Set-in Half Sleeve With YKK Zipper Jersey",
  "Men's Polo Set-in Full Sleeve With YKK Zipper Jersey",
  "Men's Polo Raglan Half Sleeve With YKK Zipper Jersey",
  "Men's Polo Raglan Full Sleeve With YKK Zipper Jersey",
  "Men's Crew Neck Tank Top",
  "Men's V-Neck Tank Top",
  "Oversized Raglan Half Sleeve Jersey",
  "Oversized Set-in Half Sleeve Jersey",
  "Oversized Set-in Half Sleeve Button Jersey",
  "Oversized Raglan Half Sleeve Button Jersey",
  "Men's Football Shorts",
  "Men's Atheletic Shorts",
  "Men's Track Pants",
  "Men's Track Pants - Superpoly 220 GSM",
  "Men's Athletic Shorts - Superpoly 220 GSM"
];

export const CreateOrder = () => {
  const { addOrder, currentUser } = useAppContext();
  const navigate = useNavigate();
  const [dbProducts, setDbProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setDbProducts(data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProducts();
  }, []);

  const [formData, setFormData] = useState({
    category: '',
    productName: '',
    productCode: '',
    sizes: [{ size: 'M', quantity: 1 }],
    sleeve: '',
    color: 'Black',
    customerName: '',
    phone: '',
    email: '',
    address: '',
    orderDate: new Date().toISOString().split('T')[0],
    deliveryDate: '',
    notes: '',
  });

  const [attachments, setAttachments] = useState([]);
  const [voiceNote, setVoiceNote] = useState(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = React.useRef(null);
  const audioChunksRef = React.useRef([]);
  const timerRef = React.useRef(null);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        const file = new File([audioBlob], `Recording_${new Date().getTime()}.mp3`, { type: 'audio/mp3' });
        setVoiceNote({ url: URL.createObjectURL(file), name: file.name, raw: file });
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable. Please check browser permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const deleteRecording = () => {
    setVoiceNote(null);
    setRecordingTime(0);
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'sizes') {
        data.append('sizes', JSON.stringify(formData.sizes));
      } else {
        data.append(key, formData[key]);
      }
    });

    attachments.forEach(fileObj => {
      if (fileObj.raw) {
        data.append('attachments', fileObj.raw);
      }
    });

    if (voiceNote && voiceNote.raw) {
      data.append('voiceNote', voiceNote.raw);
    }

    const success = await addOrder(data);
    if (success) {
      navigate('/orders');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Create New Order</h1>
        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/')}>Cancel</Button>
          <Button type="submit" variant="primary">Save Order</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Product Information */}
        <Card className="col-span-1">
          <CardHeader title="Product Information" icon={Package} />
          <CardBody className="flex flex-col gap-4">
            <Select 
              label="Category" 
              name="category"
              value={formData.category}
              onChange={handleChange}
              options={[
                {label: 'Select Category', value: ''},
                {label: 'T-shirts (V-neck and crewneck)', value: 'T-shirts (V-neck and crewneck)'},
                {label: 'Polos', value: 'Polos'},
                {label: 'Tank tops', value: 'Tank tops'},
                {label: 'Button-down shirts', value: 'Button-down shirts'},
                {label: 'Jerseys', value: 'Jerseys'},
                {label: 'Bottoms', value: 'Bottoms'}
              ]}
            />
            <Select 
              label="Product Name" 
              name="productName"
              value={formData.productName}
              onChange={(e) => {
                const selectedName = e.target.value;
                const match = dbProducts.find(p => p.ProductName === selectedName);
                setFormData({ 
                  ...formData, 
                  productName: selectedName, 
                  productCode: match ? match.ProductCode : '' 
                });
              }}
              options={[
                {label: 'Select Product Name', value: ''},
                ...dbProducts.map(p => ({label: p.ProductName, value: p.ProductName}))
              ]}
              required 
            />
            <Select 
              label="Product Code" 
              name="productCode"
              value={formData.productCode}
              onChange={(e) => {
                const selectedCode = e.target.value;
                const match = dbProducts.find(p => p.ProductCode === selectedCode);
                setFormData({ 
                  ...formData, 
                  productCode: selectedCode, 
                  productName: match ? match.ProductName : '' 
                });
              }}
              options={[
                {label: 'Select Product Code', value: ''},
                ...dbProducts.map(p => ({label: p.ProductCode, value: p.ProductCode}))
              ]}
              required
            />
            <div className="flex flex-col gap-2 bg-bg-main p-3 rounded-md border border-border">
              <label className="form-label font-medium text-primary">Sizes & Quantities</label>
              {formData.sizes.map((item, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Select 
                    className="flex-1"
                    value={item.size}
                    onChange={(e) => {
                      const newSizes = [...formData.sizes];
                      newSizes[index].size = e.target.value;
                      setFormData({ ...formData, sizes: newSizes });
                    }}
                    options={[
                      {label: 'S', value: 'S'},
                      {label: 'M', value: 'M'},
                      {label: 'L', value: 'L'},
                      {label: 'XL', value: 'XL'}
                    ]}
                  />
                  <Input 
                    type="number"
                    min="1"
                    className="w-20"
                    value={item.quantity}
                    onChange={(e) => {
                      const newSizes = [...formData.sizes];
                      newSizes[index].quantity = parseInt(e.target.value, 10) || 1;
                      setFormData({ ...formData, sizes: newSizes });
                    }}
                  />
                  {formData.sizes.length > 1 && (
                    <button type="button" onClick={() => {
                      const newSizes = formData.sizes.filter((_, i) => i !== index);
                      setFormData({ ...formData, sizes: newSizes });
                    }} className="text-danger hover:text-danger/80 transition-colors p-1">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                className="w-full text-xs mt-2 border-dashed"
                onClick={() => setFormData({ ...formData, sizes: [...formData.sizes, { size: 'M', quantity: 1 }] })}
              >
                <Plus size={14} /> Add Size
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Select 
                label="Sleeve" 
                name="sleeve"
                value={formData.sleeve}
                onChange={handleChange}
                options={[
                  {label: 'Select Sleeve', value: ''},
                  {label: 'Half Sleeve', value: 'Half Sleeve'},
                  {label: 'Full Sleeve', value: 'Full Sleeve'},
                  {label: 'Sleeveless', value: 'Sleeveless'}
                ]}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select 
                label="Color" 
                name="color"
                value={formData.color}
                onChange={handleChange}
                options={[
                  {label: 'Black', value: 'Black'},
                  {label: 'White', value: 'White'},
                  {label: 'Navy Blue', value: 'Navy Blue'},
                  {label: 'Red', value: 'Red'}
                ]}
              />
            </div>
          </CardBody>
        </Card>

        {/* Customer Note & Attachments */}
        <Card className="col-span-1">
          <CardHeader title="Customer Note & Attachments" icon={FileText} />
          <CardBody className="flex flex-col gap-4">
            <div className="form-control">
              <label className="form-label">Customer Note</label>
              <textarea 
                className="form-input" 
                name="notes"
                rows="4" 
                placeholder="Add customer notes here..."
                value={formData.notes}
                onChange={handleChange}
              ></textarea>
            </div>
            <div className="form-control mt-2">
              <label className="form-label">Attachment</label>
              <FileUpload onFileSelect={(file) => {
                const url = URL.createObjectURL(file);
                setAttachments([...attachments, { name: file.name, url, raw: file }]);
              }} />
              {attachments.length > 0 && (
                <div className="mt-2 text-xs text-muted flex flex-col gap-1 bg-bg-main p-2 rounded border border-border">
                  <span className="font-semibold text-primary mb-1">Uploaded Images:</span>
                  {attachments.map((a, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                      {a.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-control mt-4">
              <label className="form-label">Voice Note</label>
              <div className="flex items-center gap-4 bg-bg-main border border-border p-3 rounded-md">
                {!voiceNote && !isRecording && (
                  <button type="button" onClick={startRecording} className="p-2 bg-primary-light text-primary hover:bg-primary/20 rounded-full transition-colors">
                    <Mic size={20} />
                  </button>
                )}
                {!voiceNote && isRecording && (
                  <button type="button" onClick={stopRecording} className="p-2 bg-danger-bg text-danger hover:bg-danger/20 rounded-full transition-colors animate-pulse">
                    <Square size={20} fill="currentColor" />
                  </button>
                )}
                {voiceNote && (
                  <div className="p-2 bg-success-bg text-success rounded-full">
                    <Mic size={20} />
                  </div>
                )}
                
                <div className="flex-1 text-sm font-medium">
                  {isRecording ? (
                    <span className="text-danger">Recording...</span>
                  ) : voiceNote ? (
                    <span className="text-success" title={voiceNote.name}>
                      {voiceNote.name.length > 20 ? voiceNote.name.substring(0,20) + '...' : voiceNote.name}
                    </span>
                  ) : (
                    <span className="text-muted">Record voice note</span>
                  )}
                </div>
                
                <div className="text-xs font-semibold text-muted">
                  {isRecording ? formatTime(recordingTime) : voiceNote ? 'Ready' : '0:00'}
                </div>
                
                {voiceNote ? (
                  <>
                    <button type="button" onClick={() => {
                        const audio = new Audio(voiceNote.url);
                        audio.play();
                      }} className="p-2 bg-primary text-white rounded-full hover:bg-primary-hover transition-colors">
                      <Play size={16} fill="currentColor" />
                    </button>
                    <button type="button" onClick={deleteRecording} className="p-2 text-danger hover:bg-danger-bg rounded-full transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Customer Details */}
        <Card className="col-span-1">
          <CardHeader title="Customer Details" icon={User} />
          <CardBody className="flex flex-col gap-4">
            <Input 
              label="Order Date" 
              type="date"
              name="orderDate"
              value={formData.orderDate}
              onChange={handleChange}
            />
            <Input 
              label="Delivery Date" 
              type="date"
              name="deliveryDate"
              value={formData.deliveryDate}
              onChange={handleChange}
            />
            <Input 
              label="Customer Name" 
              name="customerName"
              placeholder="Enter customer name" 
              value={formData.customerName}
              onChange={handleChange}
              required 
            />
            <Input 
              label="Phone Number" 
              name="phone"
              placeholder="Enter phone number" 
              value={formData.phone}
              onChange={handleChange}
              required 
            />
            <Input 
              label="Email" 
              type="email"
              name="email"
              placeholder="Enter email" 
              value={formData.email}
              onChange={handleChange}
            />
            <div className="form-control">
              <label className="form-label">Address</label>
              <textarea 
                className="form-input" 
                name="address"
                rows="3" 
                placeholder="Enter address"
                value={formData.address}
                onChange={handleChange}
              ></textarea>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Order Details" icon={ClipboardList} />
        <CardBody className="grid grid-cols-4 gap-6">
            <Select 
              label="Sales Person" 
              options={[
                {label: 'Select sales person', value: ''}, 
                {label: currentUser?.name || 'Current User', value: currentUser?.formattedId || ''}
              ]}
              value={currentUser?.formattedId || ''}
              disabled
            />
            <Input 
              label="Total Quantity" 
              type="number"
              value={formData.sizes.reduce((acc, curr) => acc + (curr.quantity || 0), 0)}
              readOnly 
            />
            <Select 
              label="Printing Method" 
              options={[
                {label: 'Screen Print', value: 'screen'}, 
                {label: 'DTG', value: 'dtg'}, 
                {label: 'Embroidery', value: 'embroidery'},
                {label: 'AOP', value: 'aop'}
              ]}
            />
            <div className="form-control">
              <label className="form-label">Printing Side</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked /> Front</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked /> Back</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" /> Sleeve</label>
              </div>
            </div>
        </CardBody>
      </Card>
    </form>
  );
};
