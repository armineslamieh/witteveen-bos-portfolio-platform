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
  const computeRating = () => {
    if (riskCount < 3) {
      return { ratingLabel: null, ratingBadgeClass: 'bg-blue-100 text-blue-800', description: 'Add at least 3 risks to calculate a complexity rating.' };
    }

    if (riskCount < 5) {
      return { ratingLabel: 'Low', ratingBadgeClass: 'bg-green-100 text-green-800', description: '3-4 risks' };
    }

    if (riskCount < 7) {
      return { ratingLabel: 'Medium', ratingBadgeClass: 'bg-yellow-100 text-yellow-800', description: '5-6 risks' };
    }

    if (riskCount < 9) {
      return { ratingLabel: 'High', ratingBadgeClass: 'bg-orange-100 text-orange-800', description: '7-8 risks' };
    }

    return { ratingLabel: 'Very High', ratingBadgeClass: 'bg-red-100 text-red-800', description: '9 or more risks' };
  };

  const { ratingLabel, ratingBadgeClass, description } = computeRating();

  const isComplex = ratingLabel !== null;

  return (
    <div className="mt-4 rounded-2xl border border-[#e5e4e7] bg-[#f4f3ec] p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase ${isComplex ? 'bg-indigo-100 text-indigo-800' : 'bg-blue-100 text-blue-800'}`}>
          {isComplex ? 'Complex' : 'Non-complex'}
        </span>
        {isComplex && (
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase ${ratingBadgeClass}`}>
            {ratingLabel}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-[#3B4A57]">
        {riskCount} risk{riskCount !== 1 ? 's' : ''} - {description}
      </p>
    </div>
  );
};
