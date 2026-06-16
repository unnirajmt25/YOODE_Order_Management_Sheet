import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Layers } from 'lucide-react';

export const CustomerProof = () => {
  const { id } = useParams();
  const { orders } = useAppContext();
  
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return <Navigate to="/" replace />;
  }

  // Get the proof image
  const proofImage = order.proofs?.find(p => p.url.match(/\.(jpeg|jpg|gif|png|webp)$/i) || p.url.startsWith('blob:'))?.url;

  // Calculate sizing totals
  const sizesList = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
  const sizeMap = {};
  if (order.sizes) {
    order.sizes.forEach(s => {
      sizeMap[s.size] = s.quantity || 0;
    });
  } else if (order.size && order.quantity) {
    sizeMap[order.size] = order.quantity;
  }

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Top Header - Blue */}
      <div className="bg-[#3b82f6] text-white px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Layers size={40} className="opacity-90" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">YOODE</h1>
            <p className="text-sm opacity-80 text-white/90" style={{ margin: 0 }}>www.yoode.com</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm mb-1"><span className="opacity-80">Customer:</span> <span className="font-bold text-lg uppercase">{order.customerName}</span></p>
          <p className="text-sm mb-1"><span className="opacity-80">Job:</span> <span className="font-semibold">{order.id}</span></p>
          <p className="text-sm"><span className="opacity-80">Ver:</span> <span className="font-semibold">V1</span></p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-8 py-6">
        <div className="flex justify-between text-sm mb-8 font-medium">
          <p>Production Notes: {order.notes || 'N/A'}</p>
          <p>Production Notes: {order.notes || 'N/A'}</p>
        </div>

        {/* Images */}
        <div className="flex justify-center items-center mb-12 min-h-[400px]">
           {proofImage ? (
             <div className="flex flex-col items-center gap-4">
               <img src={proofImage} alt="Proof" className="max-w-[800px] w-full object-contain drop-shadow-md" />
               <p className="font-bold tracking-wider mt-4">FRONT / BACK</p>
             </div>
           ) : (
             <p className="text-muted italic">No proof image available.</p>
           )}
        </div>
      </div>

      {/* Footer Area */}
      <div className="grid grid-cols-3 border-t-4 border-gray-400 bg-[#e5e7eb] text-sm">
        
        {/* Job Info */}
        <div className="col-span-2 p-6 bg-white border-r-4 border-white/0" style={{ backgroundColor: '#f9fafb' }}>
          <h3 className="text-gray-500 font-bold mb-4">JOB INFO:</h3>
          
          <div className="grid grid-cols-12 gap-2 mb-2">
            <div className="col-span-2 text-gray-400 text-right">Garment:</div>
            <div className="col-span-10 font-medium">{order.productName}</div>
          </div>
          
          <div className="grid grid-cols-12 gap-2 mb-2 items-center">
            <div className="col-span-2 text-gray-400 text-right">Product No:</div>
            <div className="col-span-4 font-bold">{order.productCode}</div>
            <div className="col-span-2 text-gray-400 text-right">Shirt Colors:</div>
            <div className="col-span-4 font-medium">{order.color}</div>
          </div>
          
          <div className="grid grid-cols-12 gap-2 mb-6">
            <div className="col-span-2 text-gray-400 text-right">Notes:</div>
            <div className="col-span-10 font-medium">{order.notes || 'N/A'}</div>
          </div>

          <p className="text-gray-400 mb-1 ml-4 text-xs font-bold">Sizing Info</p>
          <div className="flex ml-4">
            {sizesList.map((size, idx) => (
              <div key={size} className="flex flex-col text-center border-gray-400 border-t-2" style={{ width: '60px', borderRight: idx < sizesList.length - 1 ? '2px solid #9ca3af' : 'none' }}>
                <span className="text-gray-400 font-medium py-1">{size}</span>
                <span className="font-bold text-lg py-1 border-t-2 border-gray-400">{sizeMap[size] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Artwork Specs */}
        <div className="col-span-1 flex">
          {/* Front */}
          <div className="flex-1 p-6 border-r-2 border-white">
            <h3 className="text-gray-500 font-bold mb-4 text-center">FRONT ARTWORK</h3>
            <p className="text-xs mb-4"><span className="text-gray-400 font-bold">LOCATION:</span> <span className="font-medium">FRONT CHEST</span></p>
            
            <p className="text-white font-bold text-xs mb-2">IMPRINT COLORS</p>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" checked readOnly /> White</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" disabled /> <span className="text-gray-500">n/a</span></label>
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" disabled /> <span className="text-gray-500">n/a</span></label>
            </div>
          </div>
          
          {/* Back */}
          <div className="flex-1 p-6">
            <h3 className="text-gray-500 font-bold mb-4 text-center">BACK ARTWORK</h3>
            <p className="text-xs mb-4"><span className="text-gray-400 font-bold">LOCATION:</span> <span className="font-medium">n/a</span></p>
            
            <p className="text-white font-bold text-xs mb-2">IMPRINT COLORS</p>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" disabled /> <span className="text-gray-500">n/a</span></label>
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" disabled /> <span className="text-gray-500">n/a</span></label>
              <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4 rounded-none" disabled /> <span className="text-gray-500">n/a</span></label>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
