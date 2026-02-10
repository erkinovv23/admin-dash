import React, { useState, useEffect } from 'react';

interface Props {
  value: number;
  onChange: (val: number) => void;
  className?: string;
  placeholder?: string;
  align?: 'left' | 'center' | 'right';
}

export const FormattedNumberInput: React.FC<Props> = ({ value, onChange, className = '', placeholder, align = 'left' }) => {
  const format = (num: number) => num.toLocaleString('en-US');
  
  // Initialize state
  const [displayValue, setDisplayValue] = useState(value === 0 ? '' : format(value));

  // Sync with external prop changes
  useEffect(() => {
    const currentNumeric = parseInt(displayValue.replace(/,/g, '') || '0', 10);
    // Only update display if the external value differs from our current parsed value
    // This prevents cursor jumping when the parent passes back the same value we just emitted
    if (value !== currentNumeric) {
      setDisplayValue(value === 0 ? '' : format(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, ''); // Remove non-digits
    
    if (!raw) {
      setDisplayValue('');
      onChange(0);
      return;
    }

    const num = parseInt(raw, 10);
    // Update display immediately for responsiveness
    setDisplayValue(format(num));
    // Propagate change
    onChange(num);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={handleChange}
      className={className}
      placeholder={placeholder}
      style={{ textAlign: align }}
    />
  );
};