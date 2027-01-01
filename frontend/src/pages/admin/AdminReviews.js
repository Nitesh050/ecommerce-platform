import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmButton from '../../components/ConfirmButton';
import StarRating from '../../components/StarRating';
import { useAccountData } from '../../hooks/useAccountData';
import { formatDate } from '../../utils/date';
import LoadState from './LoadState';
import Pager from './Pager';

const AdminReviews = ({ token, onSessionExpired, send, isSaving }) => {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useAccountData(
    `/admin/reviews?page=${page}`,
    token,
    onSessionExpired
  );

  const remove = async (review) => {
    await send('DELETE', `/admin/reviews/${review.id}`);
    reload();
  };

  if (!data) return <LoadState error={error} reload={reload} />;

  return (
    <section>
      {data.reviews.length === 0 && <p>No reviews yet.</p>}
      {data.reviews.map((review) => (
        <article key={review.id} className="admin-card">
          <header>
            <h2><Link to={`/products/${review.product_id}`}>{review.product_name}</Link></h2>
            <StarRating rating={review.rating} />
            <span className="orders-meta">
              {review.reviewer || 'Former customer'} · {formatDate(review.created_at)}
            </span>
          </header>
          <p className="review-body">{review.body}</p>
          <div className="admin-actions">
            <ConfirmButton
              label="Remove review"
              question="Remove this review for good?"
              onConfirm={() => remove(review)}
              disabled={isSaving}
            />
          </div>
        </article>
      ))}
      <Pager page={page} hasMore={data.has_more} onChange={setPage} />
    </section>
  );
};

export default AdminReviews;
