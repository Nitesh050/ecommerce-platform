import React, { useState } from 'react';
import '../styles/Auth.css';

const FIELDS = [
  { name: 'name', label: 'Full name', autoComplete: 'name', maxLength: 255 },
  {
    name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel-national',
    pattern: '[6-9][0-9]{9}', title: 'Enter a 10-digit Indian mobile number'
  },
  { name: 'address', label: 'Address', autoComplete: 'street-address', maxLength: 500 },
  { name: 'city', label: 'City', autoComplete: 'address-level2', maxLength: 100 },
  { name: 'state', label: 'State', autoComplete: 'address-level1', maxLength: 100 },
  {
    name: 'pincode', label: 'PIN code', inputMode: 'numeric', autoComplete: 'postal-code',
    pattern: '[1-9][0-9]{5}', title: 'Enter a 6-digit PIN code'
  }
];

const EMPTY = Object.fromEntries(FIELDS.map(({ name }) => [name, '']));

const DeliveryForm = ({ onSubmit, isSubmitting, error, submitLabel }) => {
  const [delivery, setDelivery] = useState(EMPTY);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(delivery);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {FIELDS.map(({ name, label, ...inputProps }) => (
        <React.Fragment key={name}>
          <label htmlFor={`delivery-${name}`}>{label}</label>
          <input
            id={`delivery-${name}`}
            value={delivery[name]}
            onChange={(e) => setDelivery({ ...delivery, [name]: e.target.value })}
            required
            {...inputProps}
          />
        </React.Fragment>
      ))}
      {error && <p className="auth-form-error" role="alert">{error}</p>}
      <button type="submit" className="pay-now-button" disabled={isSubmitting}>
        {isSubmitting ? 'Placing order...' : submitLabel}
      </button>
    </form>
  );
};

export default DeliveryForm;
