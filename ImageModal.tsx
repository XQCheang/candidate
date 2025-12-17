import React from 'react';
import { X, Copy, Check, ExternalLink } from 'lucide-react';

interface ImageModalProps {
  src: string;
  onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ src, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy image:', err);
      alert('Failed to copy image. Browser might not support this.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={e => e.stopPropagation()}>
        <div className="bg-white rounded-t-xl p-2 w-full flex justify-between items-center border-b">
           <span className="font-medium text-gray-700 pl-2">Job Image Preview</span>
           <div className="flex gap-2">
             <button 
               onClick={handleCopy}
               className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                 copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
               }`}
             >
               {copied ? <Check size={16} /> : <Copy size={16} />}
               {copied ? 'Copied' : 'Copy Image'}
             </button>
             <button onClick={onClose} className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
               <X size={20} />
             </button>
           </div>
        </div>
        <div className="bg-black/5 rounded-b-xl overflow-hidden flex items-center justify-center border-x border-b border-gray-200">
          <img src={src} alt="Job Detail" className="max-w-full max-h-[80vh] object-contain" />
        </div>
      </div>
    </div>
  );
};