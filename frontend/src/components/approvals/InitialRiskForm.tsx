/**
 * InitialRiskForm Component
 * Form for adding initial risks during NEW_REQUEST to PROPOSAL approval
 */

import { useState, useImperativeHandle, forwardRef } from 'react';
import { Trash2, Plus } from 'lucide-react';
import type { RiskInput, Severity } from '../../types/approval';
import { ComplexityPreview } from './ComplexityPreview';

interface InitialRiskFormProps {
  risks: RiskInput[];
  onChange: (risks: RiskInput[]) => void;
}

interface InitialRiskFormHandle {
  validate: () => boolean;
}

export const InitialRiskForm = forwardRef<InitialRiskFormHandle, InitialRiskFormProps>(
  ({ risks, onChange }, ref) => {
    const [errors, setErrors] = useState<{ [key: number]: string }>({});

    const addRisk = () => {
      const newRisk: RiskInput = { description: '', severity: 'MEDIUM' };
      onChange([...risks, newRisk]);
    };

    const removeRisk = (index: number) => {
      onChange(risks.filter((_, i) => i !== index));
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[index];
        return newErrors;
      });
    };

    const updateRisk = (index: number, field: keyof RiskInput, value: string) => {
      const newRisks = [...risks];
      newRisks[index] = { ...newRisks[index], [field]: value };
      onChange(newRisks);

      // Clear error if field is now valid
      if (value.trim().length > 0) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[index];
          return newErrors;
        });
      }
    };

    const validateRisks = (): boolean => {
      const newErrors: { [key: number]: string } = {};
      risks.forEach((risk, i) => {
        if (!risk.description.trim()) {
          newErrors[i] = 'Description is required';
        }
      });
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    // Expose validation via imperative handle
    useImperativeHandle(ref, () => ({
      validate: validateRisks,
    }), [risks]);

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">Initial Risks</h3>
        <button
          type="button"
          onClick={addRisk}
          className="flex items-center gap-1 px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded"
        >
          <Plus size={16} /> Add Risk
        </button>
      </div>

      {risks.length === 0 ? (
        <p className="text-sm text-gray-500">
          No risks added. Click "Add Risk" to begin.
        </p>
      ) : (
        <div className="space-y-3">
          {risks.map((risk, index) => (
            <div
              key={index}
              className="p-3 border border-gray-200 rounded-lg bg-white space-y-2"
            >
              <div className="flex gap-2 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Risk description (e.g., Supply chain delay)"
                    value={risk.description}
                    onChange={(e) =>
                      updateRisk(index, 'description', e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded text-sm ${
                      errors[index]
                        ? 'border-red-500'
                        : 'border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-blue-400`}
                  />
                  {errors[index] && (
                    <p className="text-xs text-red-600 mt-1">{errors[index]}</p>
                  )}
                </div>

                <select
                  value={risk.severity}
                  onChange={(e) =>
                    updateRisk(index, 'severity', e.target.value as Severity)
                  }
                  className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>

                <button
                  type="button"
                  onClick={() => removeRisk(index)}
                  className="text-red-500 hover:bg-red-50 p-2 rounded"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ComplexityPreview riskCount={risks.length} />
    </div>
  );
});

InitialRiskForm.displayName = 'InitialRiskForm';
