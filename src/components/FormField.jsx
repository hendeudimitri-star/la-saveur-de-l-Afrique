import { useId } from 'react';

export default function FormField({ label, error, as: Tag = 'input', className = '', children, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-dark mb-2">{label}</label>
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full px-4 py-3 rounded-xl border ${error ? 'border-red-600' : 'border-sand-dark'} bg-sand/50 focus:outline-none focus:border-gold-dark focus:ring-1 focus:ring-gold-dark transition-colors disabled:opacity-60 ${className}`}
        {...props}
      >
        {children}
      </Tag>
      {error && <p id={`${id}-error`} className="text-red-700 text-xs mt-1">{error}</p>}
    </div>
  );
}
