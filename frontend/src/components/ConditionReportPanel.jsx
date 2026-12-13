import React from 'react';
import { ComingSoon } from './ComingSoon';
import { conditionExample } from './AiExamples';

export function ConditionReportPanel({ condition }) {
  // Condition reports are shown for used and refurbished parts only.
  if (condition === 'New') return null;

  return (
    <ComingSoon
      title="AI Condition Report"
      description="Will grade the part from its photos and point out visible damage."
      action="View Condition Report"
      example={conditionExample}
    />
  );
}
