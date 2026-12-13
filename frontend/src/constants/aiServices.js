/** The six AI services planned for SmartAutos. None is built yet. */
export const AI_SERVICES = [
  { id: 'ai-compat', name: 'Compatibility Checker', fallback: 'Buyers see the seller-declared fitment.' },
  { id: 'ai-condition', name: 'Used Part Condition Analyzer', fallback: 'Sellers describe the condition in the listing text.' },
  { id: 'ai-price', name: 'Smart Price Estimator', fallback: 'Sellers enter the price manually.' },
  { id: 'ai-fraud', name: 'Fake Listing & Fraud Detection', fallback: 'New and edited listings are held for administrator review.' },
  { id: 'ai-advisor', name: 'Car Maintenance & Parts Advisor', fallback: 'Basic keyword-based advice is shown instead.' },
  { id: 'ai-compare', name: 'Comparison Summarizer', fallback: 'The comparison table is shown without a summary.' },
];
