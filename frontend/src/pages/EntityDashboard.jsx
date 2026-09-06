import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import ComplianceBadge from '../components/ComplianceBadge.jsx';
import FinancialChart from '../components/FinancialChart.jsx';

export default function EntityDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entity, setEntity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getEntity(id).then(setEntity).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-center">
    <div><p className="text-red-600 text-lg mb-4">{error}</p>
    <button onClick={() => navigate('/')} className="text-green-600 hover:underline">Back to search</button></div></div>;
  if (!entity) return null;

  const fmt = a => !a ? '—' : a >= 1e7 ? `₹${(a/1e7).toFixed(2)} Cr` : a >= 1e5 ? `₹${(a/1e5).toFixed(2)} L` : `₹${a.toLocaleString('en-IN')}`;
  const badge = entity.type === 'RUPP' ? 'bg-orange-100 text-orange-700'
              : entity.type === 'NGO' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700 mb-2">← Back to search</button>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${badge}`}>
                  [{entity.type === 'NPO_SECTION8' ? 'NPO' : entity.type}]</span>
                <h1 className="text-2xl font-bold text-gray-900">{entity.name}</h1>
              </div>
              <p className="text-gray-600 mt-1">{entity.registration.state} • {entity.registration.sector} • Est. {entity.registration.yearFounded}</p>
            </div>
            <ComplianceBadge status={entity.compliance.overall} size="lg" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Registration Details</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {entity.identifiers.map(idn => (
              <div key={idn.identifier_value}>
                <p className="text-sm text-gray-500">{idn.identifier_type.replace(/_/g, ' ')}</p>
                <p className="font-medium">{idn.identifier_value}</p>
                <p className="text-xs text-gray-400">Source: {idn.source}</p>
              </div>))}
            <div><p className="text-sm text-gray-500">Registered Address</p>
              <p className="font-medium text-sm">{entity.registration.address}</p></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Compliance Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-medium text-gray-700 mb-2">FCRA (Foreign Funding)</h3>
              <div className="flex justify-between text-sm"><span className="text-gray-600">Licence Status</span>
                <span className={`font-medium ${entity.compliance.fcra.status === 'VALID' ? 'text-green-600' : entity.compliance.fcra.status === 'CANCELLED' ? 'text-red-600' : 'text-gray-600'}`}>
                  {entity.compliance.fcra.status}</span></div>
              {entity.compliance.fcra.expiryDate && (
                <div className="flex justify-between text-sm mt-2"><span className="text-gray-600">Valid Until</span>
                  <span className="font-medium">{new Date(entity.compliance.fcra.expiryDate).toLocaleDateString('en-IN')}</span></div>)}
            </div>
            {entity.type !== 'RUPP' && (
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Income Tax Exemption</h3>
                {[['Section 12A', entity.compliance.incomeTax.section12A], ['Section 80G', entity.compliance.incomeTax.section80G]].map(([l, v]) => (
                  <div key={l} className="flex justify-between text-sm mb-2"><span className="text-gray-600">{l}</span>
                    <span className={`font-medium ${v === 'REGISTERED' ? 'text-green-600' : v === 'REVOKED' ? 'text-red-600' : 'text-yellow-600'}`}>{v}</span></div>))}
              </div>)}
            {entity.type === 'RUPP' && entity.compliance.eci && (
              <div>
                <h3 className="font-medium text-gray-700 mb-2">Election Commission</h3>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Status</span>
                  <span className={`font-medium ${entity.compliance.eci.isDelisted ? 'text-red-600' : 'text-green-600'}`}>
                    {entity.compliance.eci.isDelisted ? 'DELISTED' : 'ACTIVE'}</span></div>
                {entity.compliance.eci.isDelisted && entity.compliance.eci.delistedDate && (
                  <div className="flex justify-between text-sm mt-2"><span className="text-gray-600">Delisted On</span>
                    <span className="font-medium">{new Date(entity.compliance.eci.delistedDate).toLocaleDateString('en-IN')}</span></div>)}
              </div>)}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Financial History</h2>
          {entity.financials.length > 0 ? <FinancialChart financials={entity.financials} />
            : <p className="text-gray-500 text-center py-8">No financial data available</p>}
        </div>

        {entity.keyPeople.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Key People</h2>
            <div className="space-y-3">
              {entity.keyPeople.map(p => (
                <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <div><p className="font-medium">{p.name}</p><p className="text-sm text-gray-500">{p.role}</p></div>
                  <div className="text-right text-sm">
                    <p className="text-gray-600">Since: {p.since ? new Date(p.since).getFullYear() : '—'}</p>
                    {p.otherRolesCount > 0 && <p className="text-orange-600 text-xs">⚠️ Holds {p.otherRolesCount} other role(s)</p>}
                  </div>
                </div>))}
            </div>
          </div>)}

        {entity.type === 'RUPP' && entity.donations.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Political Donations</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="py-2 px-4">Donor</th><th className="py-2 px-4">Type</th>
                  <th className="py-2 px-4">FY</th><th className="py-2 px-4 text-right">Amount</th>
                  <th className="py-2 px-4">Mode</th></tr></thead>
                <tbody>{entity.donations.map((d, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="py-2 px-4 font-medium">{d.donorName}</td>
                    <td className="py-2 px-4"><span className={`px-2 py-0.5 rounded text-xs ${d.donorType === 'CORPORATE' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100'}`}>{d.donorType}</span></td>
                    <td className="py-2 px-4 text-gray-600">FY {d.fiscalYear}</td>
                    <td className="py-2 px-4 text-right font-medium">{fmt(d.amount)}</td>
                    <td className="py-2 px-4 text-gray-600">{d.paymentMode}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          </div>)}

        <div className="bg-gray-100 rounded-xl p-4 text-sm text-gray-600">
          <p><strong>Data Provenance:</strong> All information is sourced from public government records (NGO Darpan, MHA FCRA, ECI, MCA21, Income Tax Department).</p>
          <p className="mt-1">Last synced: {new Date(entity.lastSyncedAt).toLocaleString('en-IN')}</p>
        </div>
      </div>
    </div>
  );
}
