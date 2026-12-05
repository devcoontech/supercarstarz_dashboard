import { useState } from 'react';
import { FiEye, FiEyeOff, FiMessageSquare, FiStar } from 'react-icons/fi';
import { api, qs, useApi } from '../../lib/api';
import { useAction } from '../../lib/hooks';
import { ErrorBox, Loading } from '../../components/feedback';
import { Pager } from '../../components/Pager';
import { Badge, Empty, Panel, Tabs } from '../../components/ui';
import { fmtDateTime } from '../../lib/format';
import { go } from '../../lib/nav';

type Status = 'pending' | 'published' | 'hidden';
type Review = {
  id: string; rating: number; comment: string | null; displayName: string; status: Status; createdAt: string; moderatedAt: string | null;
  booking: { id: string; ref: string }; customer: { id: string; name: string; email: string }; vehicle: { make: string; model: string };
};
type Page = { items: Review[]; total: number; counts: Record<Status, number> };

const LIMIT = 50;
const statusLabel: Record<Status, string> = { pending: 'New', published: 'Shown', hidden: 'Hidden' };

function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <FiStar key={n} className={n <= value ? 'on' : ''} />)}
    </span>
  );
}

/**
 * Customer reviews. New ones wait here: Show puts a review in the app and on the website, Hide keeps it out.
 * Customers only ever see the name on the review (first name and initial), never their email.
 */
export default function Reviews() {
  const [tab, setTab] = useState<Status | 'all'>('pending');
  const [offset, setOffset] = useState(0);
  const { data, error, loading, reload } = useApi<Page>('/reviews' + qs({ status: tab === 'all' ? null : tab, limit: LIMIT, offset }));
  const { run, busy, error: actError } = useAction();

  const setStatus = (r: Review, status: Status) =>
    run(async () => { await api(`/reviews/${r.id}`, { method: 'PATCH', body: { status } }); reload(); },
      status === 'published' ? 'Review shown in the app and on the website' : status === 'hidden' ? 'Review hidden' : 'Review moved back to New');

  const c = data?.counts;
  return (
    <>
      <Tabs
        value={tab}
        onChange={(v) => { setTab(v); setOffset(0); }}
        items={[
          { value: 'pending', label: 'New', count: c?.pending },
          { value: 'published', label: 'Shown', count: c?.published },
          { value: 'hidden', label: 'Hidden', count: c?.hidden },
          { value: 'all', label: 'All' },
        ]}
      />
      <Panel title="Customer reviews" hint="Customers rate a booking after it is completed. Only reviews you show appear in the app and on the website.">
        <ErrorBox error={error} retry={reload} /><ErrorBox error={actError} />
        {loading && !data ? <Loading /> : null}
        {data && !data.items.length ? (
          <Empty icon={FiMessageSquare} title={tab === 'pending' ? 'No new reviews' : tab === 'all' ? 'No reviews yet' : `No ${statusLabel[tab].toLowerCase()} reviews`}>
            {tab === 'pending' ? 'New reviews appear here for you to show or hide.' : null}
          </Empty>
        ) : null}
        {data?.items.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>Rating</th><th>Review</th><th>Customer</th><th>Booking</th><th>Status</th><th className="actions-cell" /></tr></thead>
            <tbody>{data.items.map((r) => (
              <tr key={r.id}>
                <td><Stars value={r.rating} /><div className="cell-sub">{fmtDateTime(r.createdAt)}</div></td>
                <td style={{ maxWidth: 420 }}>{r.comment ? <div className="pre">{r.comment}</div> : <span className="muted">No comment</span>}</td>
                <td>
                  <button className="link-btn" onClick={() => go('customers/' + r.customer.id)}>{r.customer.name}</button>
                  <div className="cell-sub">Shown as “{r.displayName}”</div>
                </td>
                <td>
                  <button className="link-btn" onClick={() => go('bookings/' + r.booking.id)}>{r.booking.ref}</button>
                  <div className="cell-sub">{r.vehicle.make} {r.vehicle.model}</div>
                </td>
                <td><Badge status={r.status === 'hidden' ? 'inactive' : r.status} label={statusLabel[r.status]} /></td>
                <td className="actions-cell">
                  <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                    {r.status !== 'published' ? <button className="btn sm gold" disabled={busy} onClick={() => setStatus(r, 'published')}><FiEye /> Show</button> : null}
                    {r.status !== 'hidden' ? <button className="btn sm" disabled={busy} onClick={() => setStatus(r, 'hidden')}><FiEyeOff /> Hide</button> : null}
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : null}
        {data ? <Pager total={data.total} limit={LIMIT} offset={offset} onChange={setOffset} /> : null}
      </Panel>
    </>
  );
}
