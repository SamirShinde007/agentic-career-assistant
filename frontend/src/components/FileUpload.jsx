import { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import './FileUpload.css';

export default function FileUpload({ onFileSelect, isLoading, accept = '.pdf,.docx' }) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx', 'doc'].includes(ext)) {
      alert('Please upload a PDF or DOCX file.');
      return;
    }
    setSelectedFile(file);
    onFileSelect(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const onInputChange = (e) => handleFile(e.target.files[0]);

  const clearFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = '';
    onFileSelect(null);
  };

  return (
    <div
      className={`file-upload ${dragOver ? 'file-upload--drag' : ''} ${selectedFile ? 'file-upload--selected' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => !selectedFile && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onInputChange}
        style={{ display: 'none' }}
      />

      {selectedFile ? (
        <div className="file-upload__selected">
          <div className="file-upload__icon file-upload__icon--success">
            <CheckCircle size={28} />
          </div>
          <div className="file-upload__info">
            <p className="file-upload__name">{selectedFile.name}</p>
            <p className="file-upload__size">
              {(selectedFile.size / 1024).toFixed(1)} KB — Ready to analyze
            </p>
          </div>
          {!isLoading && (
            <button className="file-upload__clear" onClick={clearFile}>
              <X size={18} />
            </button>
          )}
        </div>
      ) : (
        <div className="file-upload__idle">
          <div className={`file-upload__icon ${dragOver ? 'file-upload__icon--drag' : ''}`}>
            {dragOver ? <FileText size={32} /> : <Upload size={32} />}
          </div>
          <p className="file-upload__title">
            {dragOver ? 'Drop your resume here' : 'Drag & drop your resume'}
          </p>
          <p className="file-upload__subtitle">or click to browse</p>
          <div className="file-upload__formats">
            <span className="badge badge-blue">PDF</span>
            <span className="badge badge-blue">DOCX</span>
          </div>
        </div>
      )}
    </div>
  );
}
