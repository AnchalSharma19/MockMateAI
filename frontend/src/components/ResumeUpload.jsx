import { useState, useRef } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

export default function ResumeUpload({ onParsed }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }

    setUploading(true);
    setFileName(file.name);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/api/resume/parse', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onParsed(data.resumeText);
      toast.success(`Resume parsed (${data.pageCount} page${data.pageCount > 1 ? 's' : ''})`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to parse resume');
      setFileName('');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
        ${dragging ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30' : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'}
        ${fileName ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/20' : ''}`}
    >
      <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />

      {uploading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">Parsing your resume with AI...</p>
        </div>
      ) : fileName ? (
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-2xl">✅</div>
          <p className="text-indigo-600 dark:text-indigo-400 font-semibold">{fileName}</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm">Click to change file</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-2xl">📄</div>
          <div>
            <p className="text-gray-700 dark:text-gray-300 font-medium">Drop your resume here or click to browse</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">PDF only, max 5MB — AI will personalize your questions</p>
          </div>
        </div>
      )}
    </div>
  );
}
