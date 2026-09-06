module.exports = function(pool) {
  const router = require('express').Router();

  router.get('/autocomplete', async (req, res) => {
    try {
      const { q, limit = 8 } = req.query;
      if (!q || q.length < 2) return res.json({ suggestions: [] });
      const result = await pool.query(
        `SELECT e.id, e.canonical_name, e.entity_type, e.state, c.overall_status AS compliance_status
         FROM entities e LEFT JOIN compliance c ON c.entity_id = e.id
         WHERE e.canonical_name ILIKE $1 ORDER BY e.canonical_name LIMIT $2`,
        [`%${q}%`, parseInt(limit)]
      );
      res.json({ suggestions: result.rows.map(r => ({
        id: r.id, name: r.canonical_name, type: r.entity_type,
        state: r.state, compliance: r.compliance_status
      }))});
    } catch (err) { console.error(err); res.status(500).json({ error: 'Search failed' }); }
  });

  router.get('/', async (req, res) => {
    try {
      const { q, type, state, compliance, page = 1, per_page = 20 } = req.query;
      const limit = Math.min(parseInt(per_page) || 20, 50);
      const offset = ((parseInt(page) || 1) - 1) * limit;

      const where = ['1=1']; const params = [];
      if (q) {
        params.push(`%${q}%`);
        where.push(`(e.canonical_name ILIKE $${params.length} OR EXISTS (
          SELECT 1 FROM entity_identifiers ei WHERE ei.entity_id = e.id AND ei.identifier_value ILIKE $${params.length}))`);
      }
      if (type) { params.push(String(type).toUpperCase()); where.push(`e.entity_type = $${params.length}`); }
      if (state) { params.push(`%${state}%`); where.push(`e.state ILIKE $${params.length}`); }
      if (compliance) { params.push(String(compliance).toUpperCase()); where.push(`c.overall_status = $${params.length}`); }

      const sql = `
        SELECT e.id, e.canonical_name, e.entity_type, e.state, e.district, e.sector, e.status,
               c.overall_status AS compliance_status, c.fcra_licence_status,
               f.total_income, f.fiscal_year AS latest_fy,
               (SELECT COUNT(*) FROM entity_people ep WHERE ep.entity_id = e.id) AS people_count,
               COUNT(*) OVER() AS total_count
        FROM entities e
        LEFT JOIN compliance c ON c.entity_id = e.id
        LEFT JOIN financials f ON f.entity_id = e.id
          AND f.fiscal_year = (SELECT MAX(fiscal_year) FROM financials WHERE entity_id = e.id)
        WHERE ${where.join(' AND ')}
        ORDER BY CASE c.overall_status WHEN 'GREEN' THEN 1 WHEN 'YELLOW' THEN 2 WHEN 'RED' THEN 3 ELSE 4 END,
                 e.canonical_name ASC
        LIMIT ${limit} OFFSET ${offset}`;

      const result = await pool.query(sql, params);
      const total = result.rows.length ? parseInt(result.rows[0].total_count) : 0;

      res.json({
        query: q || '', total, page: parseInt(page), per_page: limit,
        results: result.rows.map(r => ({
          id: r.id, name: r.canonical_name, type: r.entity_type, status: r.status,
          state: r.state, district: r.district, sector: r.sector,
          compliance: { overall: r.compliance_status, fcra: r.fcra_licence_status },
          financials: { latestIncome: r.total_income ? parseFloat(r.total_income) : null, latestFY: r.latest_fy },
          peopleCount: parseInt(r.people_count), profileUrl: `/entity/${r.id}`
        }))
      });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Search failed' }); }
  });

  return router;
};
