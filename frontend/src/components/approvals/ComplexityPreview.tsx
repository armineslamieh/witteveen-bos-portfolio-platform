/**
 * ComplexityPreview Component
 * Shows live complexity badge based on risk count
 */

import React from 'react';

interface ComplexityPreviewProps {
  riskCount: number;
}

export const ComplexityPreview: React.FC<ComplexityPreviewProps> = ({
  riskCount,
}) => {
  const isComplex = riskCount >= 3;

  return (
    <div className="mt-4 p-3 border border-gray-200 rounded-lg bg-gray-50">
      <div className="flex items-center gap-2">
        <span
          className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
            isComplex
              ? 'bg-orange-100 text-orange-800'
              : 'bg-blue-100 text-blue-800'
          }`}
        >
          {isComplex ? '🔶 COMPLEX' : '🔵 NON-COMPLEX'}
        </span>
      </div>
      <p className="text-xs text-gray-600 mt-2">
        {riskCount} risk{riskCount !== 1 ? 's' : ''} → Complexity is auto-calculated
      </p>
    </div>
  );
};
