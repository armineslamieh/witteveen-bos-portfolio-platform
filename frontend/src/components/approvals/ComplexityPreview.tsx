/**
 * ComplexityPreview Component
 * Shows live complexity rating based on risk count
 */

import React from 'react';

interface ComplexityPreviewProps {
  riskCount: number;
}

export const ComplexityPreview: React.FC<ComplexityPreviewProps> = ({
  riskCount,
}) => {
  const getRating = () => {
    if (riskCount < 3) {
      return {
        label: 'Non-complex',
        badgeClass: 'bg-blue-100 text-blue-800',
        description: 'Add at least 3 risks to calculate a complexity rating.',
      };
    }

    if (riskCount < 5) {
      return {
        label: 'Low',
        badgeClass: 'bg-green-100 text-green-800',
        description: '3-4 risks',
      };
    }

    if (riskCount < 7) {
      return {
        label: 'Medium',
        badgeClass: 'bg-yellow-100 text-yellow-800',
        description: '5-6 risks',
      };
    }

    if (riskCount < 9) {
      return {
        label: 'High',
        badgeClass: 'bg-orange-100 text-orange-800',
        description: '7-8 risks',
      };
    }

    return {
      label: 'Very High',
      badgeClass: 'bg-red-100 text-red-800',
      description: '9 or more risks',
    };
  };

  const rating = getRating();

  return (
    <div className="mt-4 rounded-2xl border border-[#e5e4e7] bg-[#f4f3ec] p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase ${rating.badgeClass}`}
        >
          {rating.label}
        </span>
      </div>
      <p className="mt-2 text-sm text-[#3B4A57]">
        {riskCount} risk{riskCount !== 1 ? 's' : ''} - {rating.description}
      </p>
    </div>
  );
};
