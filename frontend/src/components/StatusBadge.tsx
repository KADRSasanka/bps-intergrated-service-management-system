const STYLES: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  InProgress: 'bg-blue-100 text-blue-900',
  Issued: 'bg-blue-100 text-blue-900',
  Approved: 'bg-green-100 text-green-700',
  Confirmed: 'bg-green-100 text-green-700',
  Completed: 'bg-green-100 text-green-700',
  Returned: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-garnet',
  Cancelled: 'bg-slate-100 text-slate-700',
};

/**
 * One look for every status (request, reservation, rental).
 * The word always shows, so colour is never the only signal. Pairs meet 4.5:1 contrast.
 */
export function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${style}`}>{status}</span>
  );
}
