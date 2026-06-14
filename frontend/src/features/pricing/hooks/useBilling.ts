import { useState } from 'react';

export function useBilling() {
  const [annual, setAnnual] = useState(false);
  const toggleBilling = () => setAnnual((v) => !v);
  return { annual, toggleBilling };
}
