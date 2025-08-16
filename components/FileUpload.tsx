import React, { useCallback, useState } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
  onFileParse: (file: File) => void;
  small?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileParse, small }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileParse(e.dataTransfer.files[0]);
    }
  }, [onFileParse]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileParse(e.target.files[0]);
    }
  };

  if (small) {
    return (
       <div className="flex items-center justify-center">
            <label htmlFor="file-upload-small" className="cursor-pointer bg-highlight text-primary px-4 py-2 rounded-lg font-semibold hover:bg-opacity-80 transition-colors">
                Upload New CSV
            </label>
            <input id="file-upload-small" type="file" className="hidden" accept=".csv" onChange={handleChange} />
       </div>
    );
  }

  return (
    <form 
      className={`w-full max-w-lg p-8 border-2 border-dashed rounded-xl transition-colors duration-300
        ${dragActive ? 'border-highlight bg-secondary' : 'border-accent hover:border-highlight/70'}
      `}
      onDragEnter={handleDrag} 
      onSubmit={(e) => e.preventDefault()}
    >
      <input 
        id="file-upload" 
        type="file" 
        className="hidden" 
        accept=".csv"
        onChange={handleChange}
      />
      <label htmlFor="file-upload" className="flex flex-col items-center justify-center cursor-pointer">
        <UploadIcon className="w-12 h-12 text-highlight mb-4" />
        <p className="text-lg font-semibold text-light-text">
          <span className="text-highlight">Click to upload</span> or drag and drop
        </p>
        <p className="text-sm text-dark-text mt-1">CSV file only</p>
      </label>
      {dragActive && <div className="absolute inset-0" onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
    </form>
  );
};

export default FileUpload;