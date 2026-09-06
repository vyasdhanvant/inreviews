import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function FinancialChart({ financials }) {
  const data = [...financials].sort((a, b) => a.fiscalYear - b.fiscalYear).map(f => ({
    year: `FY${String(f.fiscalYear).slice(2)}-${String((f.fiscalYear + 1) % 100).padStart(2, '0')}`,
    foreign: f.income?.foreign || 0, domestic: f.income?.domestic || 0,
    government: f.income?.government || 0, expenditure: f.expenditure?.total || 0
  }));
  const fmtY = v => v >= 1e7 ? `${(v/1e7).toFixed(1)}Cr` : v >= 1e5 ? `${(v/1e5).toFixed(0)}L` : v;
  const Tip = ({ active, payload, label }) => active && payload?.length ? (
    <div className="bg-white p-3 border rounded-lg shadow-lg">
      <p className="font-semibold mb-2">{label}</p>
      {payload.map((e, i) => <p key={i} className="text-sm" style={{ color: e.color }}>
        {e.name}: ₹{(e.value / 1e5).toFixed(1)} Lakhs</p>)}
    </div>) : null;

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="year" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={fmtY} tick={{ fontSize: 12 }} />
          <Tooltip content={<Tip />} /><Legend />
          <Bar dataKey="foreign" name="Foreign (FCRA)" fill="#f97316" radius={[4,4,0,0]} />
          <Bar dataKey="domestic" name="Domestic Donations" fill="#3b82f6" radius={[4,4,0,0]} />
          <Bar dataKey="government" name="Govt Grants" fill="#8b5cf6" radius={[4,4,0,0]} />
          <Bar dataKey="expenditure" name="Total Expenditure" fill="#ef4444" radius={[4,4,0,0]} opacity={0.7} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
