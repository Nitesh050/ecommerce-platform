import React, { useState } from 'react';
import { SHOW_SOCIAL_LOGIN } from '../config';

const PROVIDERS = [
  { id: 'google', label: 'Continue with Google', icon: '🔴' },
  { id: 'facebook', label: 'Continue with Facebook', icon: '🔵' },
  { id: 'apple', label: 'Continue with Apple', icon: '⚪' }
];

const SocialLoginButtons = () => {
  const [notice, setNotice] = useState('');

  const handleClick = (label) => {
    setNotice(`${label} isn't connected yet — backend integration coming soon.`);
  };

  if (!SHOW_SOCIAL_LOGIN) return null;

  return (
    <>
      <div className="auth-divider"><span>or</span></div>
      <div className="social-login">
        {PROVIDERS.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className={`social-button social-button--${id}`}
            onClick={() => handleClick(label)}
          >
            <span className="social-icon" aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
        {notice && <p className="social-login-notice">{notice}</p>}
      </div>
    </>
  );
};

export default SocialLoginButtons;
