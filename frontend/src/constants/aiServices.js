/** The six AI services planned for SmartAutos. `live` marks the ones that are built (with rules, not trained models). */
export const AI_SERVICES = [
  { id: 'ai-compat', name: 'Compatibility Checker', live: true, note: 'Rule-based match against the fitment catalogue. If it is down, buyers see the seller-declared fitment.' },
  { id: 'ai-condition', name: 'Used Part Condition Analyzer', note: 'Sellers describe the condition in the listing text.' },
  { id: 'ai-price', name: 'Smart Price Estimator', note: 'Sellers enter the price manually.' },
  { id: 'ai-fraud', name: 'Fake Listing & Fraud Detection', live: true, note: 'Rule-based risk score. If it is down, new and edited listings are held for review.' },
  { id: 'ai-advisor', name: 'Car Maintenance & Parts Advisor', note: 'Basic keyword-based advice is shown instead.' },
  { id: 'ai-compare', name: 'Comparison Summarizer', note: 'The comparison table is shown without a summary.' },
];
