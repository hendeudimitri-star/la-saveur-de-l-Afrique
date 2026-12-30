import { useId } from 'react';

export default function Field({ label, error, help, as: Tag = 'input', children, ...props }) {
  const id = useId();
  const notes = [error && `${id}-e`, help && `${id}-h`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={notes} {...props}>{children}</Tag>
      {help && <p id={`${id}-h`} className="field-help">{help}</p>}
      {error && <p id={`${id}-e`} className="field-error">{error}</p>}
    </div>
  );
}
