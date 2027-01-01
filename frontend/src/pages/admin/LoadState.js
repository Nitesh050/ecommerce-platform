import React from 'react';

// What to show while an admin list is loading or when it failed to load.
const LoadState = ({ error, reload }) =>
  error ? (
    <div role="alert">
      <p>{error}</p>
      <button onClick={reload}>Try again</button>
    </div>
  ) : (
    <p role="status">Loading...</p>
  );

export default LoadState;
