import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import ComplianceBadge from '../components/ComplianceBadge.jsx';
import EntityCard from '../components/EntityCard.jsx';

export default function Home() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ type: '', state: '', compliance: '' });
  const navigate = useNavigate();

  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try { const d = await api.autocomplete(query); setSuggestions(d.suggestions); setShowSug(true); }
      catch (e) { console.error(e); }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const executeSearch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { q: query, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      setResults(await api.search(params));
    } catch (e) { setResults({ results: [], total: 0, error: e.message }); }
    finally { setLoading(false); }
  }, [query, filters]);

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IG</span></div>
            <span className="text-xl font-bold text-gray-900">NGO Graph</span>
            <span className="text-xs text-gray-500 ml-2">by inreviews.org</span>
          </div>
          <div className="text-sm text-gray-500">Data last synced: {new Date().toLocaleDateString('en-IN')}</div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-green-50 to-white py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Transparency for Indian NGOs & Political Parties</h1>
          <p className="text-lg text-gray-600 mb-8">Search any RUPP or NGO to see their financial health, funding sources, and compliance status.</p>

          <form onSubmit={e => { e.preventDefault(); setShowSug(false); executeSearch(); }} className="relative">
            <div className="flex shadow-lg rounded-2xl overflow-hidden">
              <input type="text" value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 200)}
                placeholder="Search by name, Darpan ID, PAN, or state..."
                className="flex-1 px-6 py-4 text-lg border-0 focus:ring-2 focus:ring-green-500 outline-none" />
              <button type="submit" className="bg-green-600 text-white px-8 py-4 font-semibold hover:bg-green-700">Search</button>
            </div>
            {showSug && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-xl border max-h-96 overflow-y-auto">
                {suggestions.map(s => (
                  <button key={s.id} type="button" onClick={() => navigate(`/entity/${s.id}`)}
                    className="w-full text-left px-6 py-3 hover:bg-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        s.type === 'RUPP' ? 'bg-orange-100 text-orange-700' :
                        s.type === 'NGO' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        [{s.type === 'NPO_SECTION8' ? 'NPO' : s.type}]</span>
                      <span className="font-medium">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">{s.state}</span>
                      <ComplianceBadge status={s.compliance} size="sm" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {['NGO', 'RUPP', 'NPO_SECTION8'].map(t => (
              <button key={t} onClick={() => setFilters({ ...filters, type: filters.type === t ? '' : t })}
                className={`px-4 py-2 rounded-full text-sm font-medium ${filters.type === t ? 'bg-green-600 text-white' : 'bg-white text-gray-700 border hover:bg-gray-50'}`}>
                {t === 'NPO_SECTION8' ? 'Section 8 Companies' : `${t}s`}
              </button>))}
            {['GREEN', 'YELLOW', 'RED'].map(s => (
              <button key={s} onClick={() => setFilters({ ...filters, compliance: filters.compliance === s ? '' : s })}
                className={`px-4 py-2 rounded-full text-sm font-medium ${filters.compliance === s ? 'bg-gray-800 text-white' : 'bg-white text-gray-700 border hover:bg-gray-50'}`}>
                {s === 'GREEN' ? '🟢 Compliant' : s === 'YELLOW' ? '🟡 Missing Filings' : '🔴 Non-Compliant'}
              </button>))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-16">
        {loading && <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="mt-2 text-gray-600">Searching...</p></div>}

        {results && !loading && (<>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-600">Found <span className="font-semibold">{results.total}</span> entities</p>
            <button onClick={() => { setQuery(''); setFilters({ type: '', state: '', compliance: '' }); setResults(null); }}
              className="text-sm text-gray-500 hover:text-gray-700">Clear filters</button>
          </div>
          {results.error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{results.error}</div>
          ) : results.results.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No entities found. Try a different search term.</div>
          ) : (
            <div className="space-y-4">{results.results.map(e => <EntityCard key={e.id} entity={e} />)}</div>
          )}
        </>)}

        {!results && !loading && (
          <div className="grid grid-cols-3 gap-4 text-center">
            {[['28', 'Entities tracked'], ['5', 'Data sources'], ['3 yrs', 'Financial history']].map(([v, l]) => (
              <div key={l} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="text-3xl font-bold text-gray-900">{v}</div>
                <div className="text-sm text-gray-500">{l}</div>
              </div>))}
          </div>)}
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">NGO Graph — A civic transparency initiative by inreviews.org</p>
          <p className="text-xs mt-2 text-gray-500">Data sourced from NGO Darpan (NITI Aayog), MHA FCRA, ECI, MCA21, and Income Tax Department.</p>
        </div>
      </footer>
    </div>
  );
}
