import { useNavigate } from 'react-router-dom';
import ComplianceBadge from './ComplianceBadge.jsx';

export default function EntityCard({ entity }) {
  const navigate = useNavigate();
  const fmt = (a) => !a ? '—' : a >= 1e7 ? `₹${(a/1e7).toFixed(1)} Cr` : a >= 1e5 ? `₹${(a/1e5).toFixed(1)} L` : `₹${a.toLocaleString('en-IN')}`;
  const badge = entity.type === 'RUPP' ? 'bg-orange-100 text-orange-700'
              : entity.type === 'NGO' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700';

  return (
    <div onClick={() => navigate(`/entity/${entity.id}`)}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 rounded text-xs font-semibold ${badge}`}>
            [{entity.type === 'NPO_SECTION8' ? 'NPO' : entity.type}]
          </span>
          <h3 className="text-lg font-semibold text-gray-900">{entity.name}</h3>
        </div>
        <ComplianceBadge status={entity.compliance?.overall} size="sm" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div><p className="text-gray-500">State</p><p className="font-medium">{entity.state}</p></div>
        <div><p className="text-gray-500">Sector</p><p className="font-medium">{entity.sector || '—'}</p></div>
        <div><p className="text-gray-500">Latest Income</p><p className="font-medium">{fmt(entity.financials?.latestIncome)}</p></div>
        <div><p className="text-gray-500">FCRA</p>
          <p className={`font-medium ${entity.compliance?.fcra === 'VALID' ? 'text-green-600' : entity.compliance?.fcra === 'CANCELLED' ? 'text-red-600' : 'text-gray-600'}`}>
            {entity.compliance?.fcra || 'N/A'}</p></div>
      </div>
    </div>
  );
}
