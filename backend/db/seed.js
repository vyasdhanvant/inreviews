require('dotenv').config();
const { Pool } = require('pg');
const { randomUUID } = require('crypto');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const entities = [
  { name: "Gramin Seva Trust", type: "NGO", state: "Uttar Pradesh", district: "Lucknow", sector: "Rural Development", founded: 2009, address: "12 Civil Lines, Lucknow, UP 226001", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2027-11-30", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "UP/2009/1852340", pan: "AAAGS4521K" },
  { name: "Bharat Water Foundation", type: "NGO", state: "Maharashtra", district: "Pune", sector: "Environment & Water", founded: 2012, address: "45 MG Road, Pune, MH 411001", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2026-09-15", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "MH/2012/0098765", pan: "AABW7823L" },
  { name: "Shiksha Bharat Mission", type: "NGO", state: "Delhi", district: "New Delhi", sector: "Education", founded: 2015, address: "8 Barakhamba Road, New Delhi 110001", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2028-03-20", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "DL/2015/1122334", pan: "AACB9245M" },
  { name: "Arogya Seva Sansthan", type: "NGO", state: "Karnataka", district: "Bengaluru", sector: "Health", founded: 2010, address: "23 Koramangala, Bengaluru, KA 560034", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2027-01-10", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "KA/2010/3344556", pan: "AADS5678N" },
  { name: "Nari Shakti Foundation", type: "NGO", state: "Rajasthan", district: "Jaipur", sector: "Women Empowerment", founded: 2013, address: "15 C-Scheme, Jaipur, RJ 302001", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2026-12-05", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "RJ/2013/7788990", pan: "AANS1234P" },
  { name: "Green Earth Society", type: "NGO", state: "Kerala", district: "Ernakulam", sector: "Environment", founded: 2011, address: "9 Marine Drive, Kochi, KL 682031", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2027-08-22", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "KL/2011/4455667", pan: "AAGE8890Q" },
  { name: "Bal Seva Trust", type: "NGO", state: "Gujarat", district: "Ahmedabad", sector: "Child Welfare", founded: 2008, address: "34 Navrangpura, Ahmedabad, GJ 380009", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2026-11-18", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "GJ/2008/9988776", pan: "AABS2345R" },
  { name: "Kisan Vikas Sansthan", type: "NGO", state: "Madhya Pradesh", district: "Bhopal", sector: "Agriculture", founded: 2014, address: "67 Arera Colony, Bhopal, MP 462016", compliance: "GREEN", fcra: "VALID", fcraExpiry: "2028-06-30", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, darpan: "MP/2014/5544332", pan: "AAKV6789S" },
  { name: "Sundarban Development Society", type: "NGO", state: "West Bengal", district: "South 24 Parganas", sector: "Rural Development", founded: 2007, address: "12 Kakdwip, WB 743347", compliance: "YELLOW", fcra: "VALID", fcraExpiry: "2025-06-30", twelveA: "REGISTERED", eightyG: "EXPIRED", lastReturn: 2022, darpan: "WB/2007/2211334", pan: "AASD9012T" },
  { name: "Himalaya Conservation Trust", type: "NGO", state: "Himachal Pradesh", district: "Shimla", sector: "Environment", founded: 2010, address: "5 Mall Road, Shimla, HP 171001", compliance: "YELLOW", fcra: "VALID", fcraExpiry: "2026-04-15", twelveA: "REGISTERED", eightyG: "NOT_APPLICABLE", lastReturn: 2023, darpan: "HP/2010/8877665", pan: "AAHC3456U" },
  { name: "Prakash Education Society", type: "NGO", state: "Bihar", district: "Patna", sector: "Education", founded: 2011, address: "28 Kankarbagh, Patna, BR 800020", compliance: "YELLOW", fcra: "VALID", fcraExpiry: "2025-09-30", twelveA: "EXPIRED", eightyG: "EXPIRED", lastReturn: 2022, darpan: "BR/2011/3344556", pan: "AAPE7890V" },
  { name: "Jeevan Jyoti Health Trust", type: "NGO", state: "Chhattisgarh", district: "Raipur", sector: "Health", founded: 2013, address: "19 Shankar Nagar, Raipur, CG 492001", compliance: "YELLOW", fcra: "VALID", fcraExpiry: "2027-02-28", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2023, darpan: "CG/2013/6677889", pan: "AAJJ1234W" },
  { name: "Sahara Foundation", type: "NGO", state: "Telangana", district: "Hyderabad", sector: "Rural Development", founded: 2009, address: "55 Banjara Hills, Hyderabad, TS 500034", compliance: "YELLOW", fcra: "EXPIRED", fcraExpiry: "2024-01-15", twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2022, darpan: "TS/2009/1122334", pan: "AASF5678X" },
  { name: "Nirmal Bharat Trust", type: "NGO", state: "Tamil Nadu", district: "Chennai", sector: "Environment", founded: 2006, address: "78 Anna Salai, Chennai, TN 600002", compliance: "RED", fcra: "CANCELLED", fcraExpiry: null, twelveA: "REVOKED", eightyG: "REVOKED", lastReturn: 2021, darpan: "TN/2006/9988776", pan: "AANB9012Y" },
  { name: "Samajik Nyaya Manch", type: "NGO", state: "Odisha", district: "Bhubaneswar", sector: "Social Justice", founded: 2008, address: "23 Saheed Nagar, Bhubaneswar, OD 751007", compliance: "RED", fcra: "CANCELLED", fcraExpiry: null, twelveA: "REGISTERED", eightyG: "EXPIRED", lastReturn: 2020, darpan: "OD/2008/4433221", pan: "AASN3456Z" },
  { name: "Vikas Sangh India", type: "NGO", state: "Maharashtra", district: "Mumbai", sector: "Urban Development", founded: 2005, address: "12 Dadar East, Mumbai, MH 400014", compliance: "RED", fcra: "CANCELLED", fcraExpiry: null, twelveA: "REVOKED", eightyG: "NOT_APPLICABLE", lastReturn: 2019, darpan: "MH/2005/5566778", pan: "AAVS7890A" },
  { name: "Bharat Digital Foundation", type: "NPO_SECTION8", state: "Karnataka", district: "Bengaluru", sector: "Technology", founded: 2016, address: "100 Feet Road, Indiranagar, Bengaluru, KA 560038", compliance: "GREEN", fcra: "NOT_APPLICABLE", fcraExpiry: null, twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, cin: "U80904KA2016NPL091234", pan: "AABD5678B" },
  { name: "India Climate Action Council", type: "NPO_SECTION8", state: "Delhi", district: "New Delhi", sector: "Environment", founded: 2018, address: "15 Hauz Khas, New Delhi 110016", compliance: "GREEN", fcra: "NOT_APPLICABLE", fcraExpiry: null, twelveA: "REGISTERED", eightyG: "REGISTERED", lastReturn: 2024, cin: "U74999DL2018NPL334567", pan: "AACA1234C" },
  { name: "Kisan Mazdoor Party", type: "RUPP", state: "Uttar Pradesh", district: "Lucknow", sector: "Politics", founded: 2010, address: "45 Hazratganj, Lucknow, UP 226001", compliance: "RED", eci: "DELISTED", eciDelistedDate: "2025-09-18", lastAuditFY: 2023, eciReg: "UP/2010/0012345" },
  { name: "Bharatiya Kisan Sangh Party", type: "RUPP", state: "Punjab", district: "Ludhiana", sector: "Politics", founded: 2012, address: "23 Model Town, Ludhiana, PB 141002", compliance: "YELLOW", eci: "ACTIVE", lastAuditFY: 2023, eciReg: "PB/2012/0056789" },
  { name: "Janta Dal Loktantrik", type: "RUPP", state: "Bihar", district: "Patna", sector: "Politics", founded: 2011, address: "8 Bailey Road, Patna, BR 800001", compliance: "YELLOW", eci: "ACTIVE", lastAuditFY: 2022, eciReg: "BR/2011/0091234" },
  { name: "Rashtriya Samaj Party", type: "RUPP", state: "Maharashtra", district: "Mumbai", sector: "Politics", founded: 2013, address: "15 Parel, Mumbai, MH 400012", compliance: "GREEN", eci: "ACTIVE", lastAuditFY: 2024, eciReg: "MH/2013/0045678" },
  { name: "Pragatisheel Manch", type: "RUPP", state: "Madhya Pradesh", district: "Indore", sector: "Politics", founded: 2015, address: "34 Vijay Nagar, Indore, MP 452010", compliance: "RED", eci: "DELISTED", eciDelistedDate: "2025-08-09", lastAuditFY: 2022, eciReg: "MP/2015/0034567" },
  { name: "Yuva Shakti Party", type: "RUPP", state: "Haryana", district: "Gurugram", sector: "Politics", founded: 2014, address: "67 Sector 29, Gurugram, HR 122001", compliance: "GREEN", eci: "ACTIVE", lastAuditFY: 2024, eciReg: "HR/2014/0078901" },
  { name: "Naya Bharat Party", type: "RUPP", state: "Rajasthan", district: "Jaipur", sector: "Politics", founded: 2016, address: "12 Malviya Nagar, Jaipur, RJ 302017", compliance: "YELLOW", eci: "ACTIVE", lastAuditFY: 2023, eciReg: "RJ/2016/0012349" },
  { name: "Samata Party of India", type: "RUPP", state: "Telangana", district: "Hyderabad", sector: "Politics", founded: 2011, address: "45 Ameerpet, Hyderabad, TS 500016", compliance: "RED", eci: "DELISTED", eciDelistedDate: "2025-09-18", lastAuditFY: 2021, eciReg: "TS/2011/0056782" }
];

const peopleData = [
  { name: "Rajesh Kumar Singh", roles: [{ entity: "Gramin Seva Trust", role: "President" }, { entity: "Kisan Mazdoor Party", role: "Treasurer" }] },
  { name: "Priya Sharma", roles: [{ entity: "Bharat Water Foundation", role: "Secretary" }] },
  { name: "Dr. Amit Verma", roles: [{ entity: "Shiksha Bharat Mission", role: "Director" }, { entity: "Bharat Digital Foundation", role: "Founder & CEO" }] },
  { name: "Sunita Devi", roles: [{ entity: "Nari Shakti Foundation", role: "President" }] },
  { name: "Mohan Lal Patel", roles: [{ entity: "Kisan Vikas Sansthan", role: "Secretary" }, { entity: "Bharatiya Kisan Sangh Party", role: "President" }] },
  { name: "Advocate Suresh Menon", roles: [{ entity: "Green Earth Society", role: "Trustee" }, { entity: "India Climate Action Council", role: "Director" }] },
  { name: "Fatima Bi", roles: [{ entity: "Bal Seva Trust", role: "Managing Trustee" }] },
  { name: "Dr. Ramesh Chandra", roles: [{ entity: "Arogya Seva Sansthan", role: "Chief Medical Officer" }, { entity: "Jeevan Jyoti Health Trust", role: "Board Member" }] },
  { name: "Vikram Singh Rathore", roles: [{ entity: "Rashtriya Samaj Party", role: "Party President" }] }
];

function generateFinancials(entity, baseIncome) {
  const hasFcra = entity.fcra === 'VALID';
  return [2022, 2023, 2024].map(fy => {
    const income = Math.round(baseIncome * (1 + (Math.random() * 0.3 - 0.1) * (fy - 2021)));
    const foreign = hasFcra ? Math.round(income * (0.2 + Math.random() * 0.3)) : 0;
    const govt = Math.round(income * (0.1 + Math.random() * 0.2));
    const domestic = Math.max(income - foreign - govt, 0);
    const programExp = Math.round(income * (0.6 + Math.random() * 0.15));
    const adminExp = Math.round(income * (0.08 + Math.random() * 0.07));
    const salaries = Math.round(income * (0.15 + Math.random() * 0.1));
    return { fy, income, domestic, foreign, govt, programExp, adminExp, salaries,
             totalExp: programExp + adminExp + salaries, assets: Math.round(income * 1.5) };
  });
}

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding database...');
    await client.query('TRUNCATE TABLE documents, entity_people, people, political_donations, compliance, financials, entity_identifiers, entities CASCADE');

    for (const entity of entities) {
      const id = randomUUID();
      entity.id = id;
      await client.query(
        `INSERT INTO entities (id, canonical_name, entity_type, status, state, district, sector, year_founded, registered_address)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, entity.name, entity.type,
         entity.compliance === 'RED' && entity.type === 'RUPP' ? 'DELISTED' : 'ACTIVE',
         entity.state, entity.district, entity.sector, entity.founded, entity.address]);

      const ids = [];
      if (entity.darpan) ids.push(['DARPAN_ID', entity.darpan, 'NGO_DARPAN']);
      if (entity.pan) ids.push(['PAN', entity.pan, 'INCOME_TAX']);
      if (entity.cin) ids.push(['CIN', entity.cin, 'MCA21']);
      if (entity.eciReg) ids.push(['ECI_REGISTRATION', entity.eciReg, 'ECI_PORTAL']);
      for (const [t, v, s] of ids) {
        await client.query(
          `INSERT INTO entity_identifiers (entity_id, identifier_type, identifier_value, source, is_active)
           VALUES ($1,$2,$3,$4,$5)`, [id, t, v, s, entity.compliance !== 'RED']);
      }

      await client.query(
        `INSERT INTO compliance (entity_id, fcra_licence_status, fcra_expiry_date, it_12a_status, it_80g_status,
           it_return_fy, eci_audit_fy, eci_delisted_date, overall_status, last_synced_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())`,
        [id, entity.fcra || 'NOT_APPLICABLE', entity.fcraExpiry,
         entity.twelveA || 'NOT_APPLICABLE', entity.eightyG || 'NOT_APPLICABLE',
         entity.lastReturn, entity.lastAuditFY, entity.eciDelistedDate, entity.compliance]);

      const base = entity.type === 'RUPP' ? 1000000 + Math.random() * 5000000 : 2000000 + Math.random() * 20000000;
      for (const f of generateFinancials(entity, base)) {
        await client.query(
          `INSERT INTO financials (entity_id, fiscal_year, total_income, domestic_donations, foreign_contribution,
             government_grants, total_expenditure, program_expenses, administrative_expenses, salaries_paid,
             total_assets, source_document_type)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [id, f.fy, f.income, f.domestic, f.foreign, f.govt, f.totalExp, f.programExp, f.adminExp, f.salaries,
           f.assets, entity.type === 'RUPP' ? 'ANNUAL_AUDIT_REPORT' : 'FC4_RETURN']);
      }
    }

    for (const person of peopleData) {
      const pid = randomUUID();
      await client.query(`INSERT INTO people (id, full_name, normalized_name) VALUES ($1,$2,$3)`,
        [pid, person.name, person.name.toLowerCase().replace(/^(dr\.|adv\.|mr\.|mrs\.|ms\.)\s+/, '').trim()]);
      for (const r of person.roles) {
        const ent = entities.find(e => e.name === r.entity);
        if (ent) await client.query(
          `INSERT INTO entity_people (entity_id, person_id, role, appointment_date, source) VALUES ($1,$2,$3,'2018-01-01','MCA21')`,
          [ent.id, pid, r.role]);
      }
    }

    const donors = ['XYZ Corporation Ltd', 'ABC Trading Co', 'Rajesh Kumar', 'Suresh Gupta', 'Meta Enterprises', 'Global Solutions Pvt Ltd'];
    for (const rupp of entities.filter(e => e.type === 'RUPP')) {
      const n = 3 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++) {
        const donor = donors[Math.floor(Math.random() * donors.length)];
        await client.query(
          `INSERT INTO political_donations (recipient_entity_id, donor_name, donor_type, donation_date, amount, payment_mode, fiscal_year, source_url)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'https://www.eci.gov.in/annual-audit-reports')`,
          [rupp.id, donor, /Ltd|Pvt|Co/.test(donor) ? 'CORPORATE' : 'INDIVIDUAL',
           `202${Math.floor(Math.random() * 3)}-06-15`, Math.round((500000 + Math.random() * 5000000) / 100) * 100,
           Math.random() > 0.5 ? 'CHEQUE' : 'DIGITAL', 2022 + Math.floor(Math.random() * 3)]);
      }
    }

    console.log(`✅ Seeded ${entities.length} entities (${entities.filter(e=>e.type==='NGO').length} NGOs, ${entities.filter(e=>e.type==='RUPP').length} RUPPs, ${entities.filter(e=>e.type==='NPO_SECTION8').length} Section 8)`);
  } catch (err) {
    console.error('Seed failed. Check DATABASE_URL in backend/.env and that PostgreSQL is running.');
    console.error(err.message);
    process.exit(1);
  } finally { client.release(); await pool.end(); }
}
seed();
