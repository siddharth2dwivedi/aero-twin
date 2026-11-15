import React from 'react';
import { DroneIllustration } from '../drone/DroneIllustration';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center bg-white border border-slate-200 rounded-xl max-w-md mx-auto ${className}`}
    >
      <div className="mb-4">
        <DroneIllustration state="idle" size={96} showScanningBeam={false} />
      </div>

      <h3 className="text-base font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 mb-5 max-w-xs leading-relaxed">{description}</p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors shadow-xs"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

