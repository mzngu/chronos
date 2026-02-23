import type { ReactNode } from "react";
import { X } from "lucide-react";

interface PopupWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
}

const PopupWrapper = ({ isOpen, onClose, children, title }: PopupWrapperProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-neutral-950/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-8 relative">
        {/* Header */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-semibold text-gray-800 mb-8">{title}</h2>
        
        {children}
      </div>
    </div>
  );
};

export default PopupWrapper;