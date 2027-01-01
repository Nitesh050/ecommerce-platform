import React, { useState } from 'react';

// Asks before doing something that can't be undone.
const ConfirmButton = ({ label, question, onConfirm, disabled }) => {
  const [isAsking, setIsAsking] = useState(false);

  if (!isAsking) {
    return (
      <button className="admin-danger" onClick={() => setIsAsking(true)} disabled={disabled}>
        {label}
      </button>
    );
  }

  const confirm = () => {
    setIsAsking(false);
    onConfirm();
  };

  return (
    <span className="admin-confirm" role="group" aria-label={question}>
      {question}
      <button className="admin-danger" onClick={confirm} disabled={disabled}>Yes</button>
      <button onClick={() => setIsAsking(false)}>No</button>
    </span>
  );
};

export default ConfirmButton;
