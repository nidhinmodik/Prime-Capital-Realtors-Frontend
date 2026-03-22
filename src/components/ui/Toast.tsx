import React, { useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  type?: 'success' | 'error' | 'info';
  autoClose?: number; // milliseconds, 0 = no auto close
}

const Toast: React.FC<ToastProps> = ({
  isOpen,
  onClose,
  message,
  type = 'info',
  autoClose = 5000,
}) => {
  useEffect(() => {
    if (!isOpen || autoClose === 0) return;

    const timer = setTimeout(onClose, autoClose);
    return () => clearTimeout(timer);
  }, [isOpen, autoClose, onClose]);

  if (!isOpen) return null;

  const bgColor = {
    error: 'bg-red-50 border-red-200',
    success: 'bg-green-50 border-green-200',
    info: 'bg-blue-50 border-blue-200',
  }[type];

  const textColor = {
    error: 'text-red-700',
    success: 'text-green-700',
    info: 'text-blue-700',
  }[type];

  const iconColor = {
    error: 'text-red-600',
    success: 'text-green-600',
    info: 'text-blue-600',
  }[type];

  const Icon = {
    error: AlertCircle,
    success: CheckCircle,
    info: Info,
  }[type];

  return (
    <div
      className={cn(
        'fixed top-4 right-4 z-50 flex items-start gap-3 p-4 rounded-lg border shadow-lg max-w-md animate-fade-in',
        bgColor
      )}
    >
      <Icon className={cn('w-5 h-5 shrink-0 mt-0.5', iconColor)} />
      <p className={cn('flex-1 text-sm font-medium', textColor)}>{message}</p>
      <button
        onClick={onClose}
        className={cn('shrink-0 p-0.5 hover:opacity-70 transition-opacity', textColor)}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
