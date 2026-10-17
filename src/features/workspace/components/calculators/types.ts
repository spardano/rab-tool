import React from 'react';

export interface CalculatorResult {
  volume: number;        // Final calculated volume to apply
  unit: string;          // Output unit (e.g., 'kg', 'm²', 'm³', 'm\'')
  formulaText: string;   // Human-readable formula summary
  notes?: string[];      // Additional technical / SNI material estimates
}

export interface CalculatorModuleProps {
  itemSatuan: string;
  initialInputs?: Record<string, any>;
  onInputsChange?: (inputs: Record<string, any>) => void;
  onResultChange: (result: CalculatorResult) => void;
}

export interface CalculatorModuleDefinition {
  id: string;
  title: string;
  subtitle: string;
  outputUnit: 'kg' | 'm2' | 'm3' | 'm' | 'unit' | 'general';
  displayUnit: string;
  iconName: string;
}
