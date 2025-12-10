import React, { useCallback } from 'react';
import { UploadedFile } from '../types';

interface FileUploadProps {
  label: string;
  files: UploadedFile[];
  onFilesAdded: (newFiles: UploadedFile[]) => void;
  onRemoveFile: (id: string) => void;
  accept?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ label, files, onFilesAdded, onRemoveFile, accept = "image/*,application/pdf" }) => {

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      processFiles(Array.from(event.target.files));
    }
    // Reset value to allow re-uploading same file if needed
    event.target.value = '';
  };

  const processFiles = (fileList: File[]) => {
    const newUploadedFiles: UploadedFile[] = fileList.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      type: file.type.includes('pdf') ? 'pdf' : 'image'
    }));
    onFilesAdded(newUploadedFiles);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wider">{label}</h3>
      
      <div 
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => document.getElementById(`file-input-${label}`)?.click()}
      >
        <input 
          id={`file-input-${label}`}
          type="file" 
          multiple 
          accept={accept} 
          className="hidden" 
          onChange={handleFileChange}
        />
        <div className="text-gray-400 mb-2">
          <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p className="text-sm text-gray-500">
          <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-400 mt-1">PDFs or Images (Max 10MB)</p>
      </div>

      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
          {files.map(file => (
            <div key={file.id} className="relative group rounded-md overflow-hidden border border-gray-200 aspect-[3/4]">
              {file.type === 'image' ? (
                <img src={file.previewUrl} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500 flex-col p-2">
                  <svg className="w-8 h-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-xs text-center break-words w-full truncate">{file.file.name}</span>
                </div>
              )}
              <button 
                onClick={(e) => { e.stopPropagation(); onRemoveFile(file.id); }}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
