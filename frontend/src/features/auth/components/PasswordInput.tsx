import { useState } from 'react';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  placeholder?: string;
  autoComplete?: string;
}

export function PasswordInput({ id, value, onChange, error, placeholder = '••••••••', autoComplete }: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="input-wrap">
      <input
        type={show ? 'text' : 'password'}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={error ? 'err' : undefined}
      />
      <button
        type="button"
        className="toggle-pw"
        aria-label="Mostrar contraseña"
        style={{ color: show ? 'var(--green)' : undefined }}
        onClick={() => setShow((v) => !v)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      </button>
    </div>
  );
}
