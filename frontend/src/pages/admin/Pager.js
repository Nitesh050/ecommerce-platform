import React from 'react';

const Pager = ({ page, hasMore, onChange }) =>
  page > 1 || hasMore ? (
    <div className="admin-actions">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}>Newer</button>
      <span>Page {page}</span>
      <button onClick={() => onChange(page + 1)} disabled={!hasMore}>Older</button>
    </div>
  ) : null;

export default Pager;
