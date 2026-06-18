import React, { useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { clsx } from 'clsx';
import './FileUpload.css';

export const FileUpload = ({ className, onFileSelect, accept, hint = "JPG, PNG, PDF (Max 10MB)", ...props }) => {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <div className={clsx('file-upload', className)} onClick={handleClick} {...props}>
      <UploadCloud size={32} className="file-upload-icon" />
      <div className="file-upload-text">Upload files</div>
      <div className="file-upload-hint">{hint}</div>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept={accept}
        style={{ display: 'none' }} 
      />
    </div>
  );
};
