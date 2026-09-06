const config = {
  GREEN:   { cls: 'bg-green-100 text-green-800 border-green-200', dot: 'bg-green-500', label: 'Compliant' },
  YELLOW:  { cls: 'bg-yellow-100 text-yellow-800 border-yellow-200', dot: 'bg-yellow-500', label: 'Missing Filings' },
  RED:     { cls: 'bg-red-100 text-red-800 border-red-200', dot: 'bg-red-500', label: 'Non-Compliant' },
  UNKNOWN: { cls: 'bg-gray-100 text-gray-800 border-gray-200', dot: 'bg-gray-400', label: 'Unknown' }
};

export default function ComplianceBadge({ status, size = 'md' }) {
  const c = config[status] || config.UNKNOWN;
  const sz = size === 'sm' ? 'text-xs px-2 py-1' : size === 'lg' ? 'text-base px-4 py-2' : 'text-sm px-3 py-1.5';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${c.cls} ${sz}`}>
      <span className={`w-2 h-2 rounded-full ${c.dot}`}></span>{c.label}
    </span>
  );
}
