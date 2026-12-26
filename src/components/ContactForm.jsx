import { useEffect, useRef, useState } from 'react';
import { links } from '../content/links.js';
import { sendEmail } from '../lib/email.js';

const EMPTY = { name: '', email: '', subject: '', message: '' };

const FIELDS = [
  { name: 'name', autoComplete: 'name' },
  { name: 'email', type: 'email', autoComplete: 'email' },
  { name: 'subject', autoComplete: 'off' },
  { name: 'message', multiline: true, autoComplete: 'off' },
];

// Returns the key of the error text in the content file, or undefined.
function errorOf(name, value) {
  if (!value.trim()) return 'required';
  if (name === 'email' && !/^[^\s@]+@([^\s@.]+\.)+[^\s@.]{2,}$/.test(value.trim())) return 'email';
}

function Field({ label, error, multiline, ...props }) {
  const id = `contact-${props.name}`;
  const Control = multiline ? 'textarea' : 'input';
  return (
    <div className={`field field--${props.name}`}>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        rows={multiline ? 6 : undefined}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm({ content }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // loading (not hydrated yet) | idle | invalid | sending | success | failure
  const [status, setStatus] = useState('loading');
  const formRef = useRef(null);

  useEffect(() => {
    // Keep anything typed before hydration.
    const typed = Object.fromEntries(new FormData(formRef.current));
    setValues((current) => ({ ...current, ...typed }));
    setStatus('idle');
  }, []);

  function handleChange({ target: { name, value } }) {
    setValues((current) => ({ ...current, [name]: value }));
    // Only fields that already show an error are checked while typing.
    setErrors((current) =>
      current[name] ? { ...current, [name]: errorOf(name, value) } : current,
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    for (const { name } of FIELDS) {
      const error = errorOf(name, values[name]);
      if (error) found[name] = error;
    }
    setErrors(found);

    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      setStatus('invalid');
      formRef.current.elements[firstInvalid].focus();
      return;
    }

    setStatus('sending');
    try {
      await sendEmail(values);
      setValues(EMPTY);
      setStatus('success');
    } catch {
      setStatus('failure');
    }
  }

  const invalid = status === 'invalid' && Object.values(errors).some(Boolean);

  return (
    <form className="form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <h3>{content.title}</h3>
      <noscript>
        <p>{content.noscript}</p>
      </noscript>
      <div className="form__status" role="status">
        {invalid && <p className="form__problem">{content.errors.summary}</p>}
      </div>

      {FIELDS.map((field) => (
        <Field
          key={field.name}
          {...field}
          label={content[field.name]}
          value={values[field.name]}
          error={content.errors[errors[field.name]]}
          onChange={handleChange}
          readOnly={status === 'sending'}
        />
      ))}

      <button
        className="button button--primary"
        type="submit"
        disabled={status === 'loading' || status === 'sending'}
      >
        {status === 'sending' ? content.sending : content.submit}
      </button>

      <div className="form__status" role="status">
        {status === 'success' && <p>{content.success}</p>}
        {status === 'failure' && (
          <p className="form__problem">
            {content.failure} <a href={`mailto:${links.email}`}>{links.email}</a>
          </p>
        )}
      </div>
    </form>
  );
}
