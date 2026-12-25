import React from 'react';

export default function PageSkeleton({ rows = 5 }) {
  return (
    <div className="enmo-container enmo-section space-y-3" role="status" aria-live="polite" aria-label="Loading">
      <div className="h-7 w-48 bg-slate-200 rounded" />
      <div className="h-4 w-72 bg-slate-200 rounded" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 w-full bg-slate-200 rounded" />
        ))}
      </div>
    </div>
  );
}