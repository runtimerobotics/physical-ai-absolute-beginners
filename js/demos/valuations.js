import { barChart, getJSON } from './util.js';

// Latest valuation per company. Excludes "talks" (not closed) and companies without a figure.
export default async function (el) {
  const { companies } = await getJSON('data/companies.json');
  const rows = companies
    .filter((c) => c.valuation_usd_b >= 1 && c.status !== 'talks')
    .sort((a, b) => b.valuation_usd_b - a.valuation_usd_b)
    .map((c) => ({ label: c.name, value: c.valuation_usd_b, source: c.source, ...c }));
  barChart(el, rows, {
    title: 'Latest valuation of Physical AI companies (US$ billions; excludes unclosed talks)',
    fmt: (v) => `$${v}B`,
    note: (r) => `${r.valuation_basis} · ${r.valuation_date ?? ''} · ${r.status}`,
  });
}
