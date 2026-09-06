module.exports = function(pool) {
  const router = require('express').Router();

  router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) return res.status(400).json({ error: 'Invalid entity ID' });

    try {
      const entityResult = await pool.query(
        `SELECT e.*, c.overall_status, c.fcra_licence_status, c.fcra_expiry_date,
                c.it_12a_status, c.it_80g_status, c.it_return_fy,
                c.eci_form24a_fy, c.eci_audit_fy, c.eci_delisted_date
         FROM entities e LEFT JOIN compliance c ON c.entity_id = e.id WHERE e.id = $1`, [id]);
      if (!entityResult.rows.length) return res.status(404).json({ error: 'Entity not found' });
      const e = entityResult.rows[0];

      const identifiers = await pool.query(
        `SELECT identifier_type, identifier_value, source, source_url, is_active
         FROM entity_identifiers WHERE entity_id = $1`, [id]);

      const financials = await pool.query(
        `SELECT fiscal_year, total_income, domestic_donations, foreign_contribution, government_grants,
                total_expenditure, program_expenses, administrative_expenses, salaries_paid,
                total_assets, source_document_type, source_url
         FROM financials WHERE entity_id = $1 ORDER BY fiscal_year DESC`, [id]);

      const people = await pool.query(
        `SELECT p.id, p.full_name, p.din, ep.role, ep.appointment_date,
                (SELECT COUNT(*) FROM entity_people ep2 WHERE ep2.person_id = p.id AND ep2.entity_id != $1) AS other_roles
         FROM entity_people ep JOIN people p ON p.id = ep.person_id WHERE ep.entity_id = $1`, [id]);

      let donations = [];
      if (e.entity_type === 'RUPP') {
        const d = await pool.query(
          `SELECT donor_name, donor_type, donation_date, amount, payment_mode, fiscal_year
           FROM political_donations WHERE recipient_entity_id = $1
           ORDER BY fiscal_year DESC, amount DESC`, [id]);
        donations = d.rows;
      }

      const documents = await pool.query(
        `SELECT document_type, fiscal_year, source_url, downloaded_at
         FROM documents WHERE entity_id = $1 ORDER BY fiscal_year DESC`, [id]);

      res.json({
        id: e.id, name: e.canonical_name, type: e.entity_type, status: e.status,
        registration: { state: e.state, district: e.district, sector: e.sector,
                        yearFounded: e.year_founded, address: e.registered_address },
        compliance: {
          overall: e.overall_status,
          fcra: { status: e.fcra_licence_status, expiryDate: e.fcra_expiry_date },
          incomeTax: { section12A: e.it_12a_status, section80G: e.it_80g_status, lastReturnFY: e.it_return_fy },
          eci: e.entity_type === 'RUPP' ? {
            form24aFY: e.eci_form24a_fy, auditFY: e.eci_audit_fy,
            delistedDate: e.eci_delisted_date, isDelisted: e.status === 'DELISTED' } : null
        },
        identifiers: identifiers.rows,
        financials: financials.rows.map(f => ({
          fiscalYear: f.fiscal_year,
          income: { total: parseFloat(f.total_income), domestic: parseFloat(f.domestic_donations),
                    foreign: parseFloat(f.foreign_contribution), government: parseFloat(f.government_grants) },
          expenditure: { total: parseFloat(f.total_expenditure), program: parseFloat(f.program_expenses),
                         administrative: parseFloat(f.administrative_expenses), salaries: parseFloat(f.salaries_paid) },
          assets: parseFloat(f.total_assets),
          source: { documentType: f.source_document_type, url: f.source_url }
        })),
        keyPeople: people.rows.map(p => ({ id: p.id, name: p.full_name, din: p.din, role: p.role,
          since: p.appointment_date, otherRolesCount: parseInt(p.other_roles) })),
        donations: donations.map(d => ({ donorName: d.donor_name, donorType: d.donor_type, date: d.donation_date,
          amount: parseFloat(d.amount), paymentMode: d.payment_mode, fiscalYear: d.fiscal_year })),
        documents: documents.rows,
        lastSyncedAt: e.updated_at
      });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch entity' }); }
  });

  return router;
};
