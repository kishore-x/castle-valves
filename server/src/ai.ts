// Deterministic demo answer engine, ported from the frontend stub so the AI
// Assistant is backed by the API. Swap for a real LLM call later; keep responses
// grounded in authorized application data only.
export function aiAnswer(q: string): string {
  const s = q.toLowerCase()
  if (s.includes('total sales'))
    return 'Total Sales (MTD) is **₹2.48 Cr**, up +18% vs last month. The October target is ₹3.00 Cr, so achievement stands at 83%.'
  if (s.includes('approval') && s.includes('project'))
    return 'Projects awaiting consultant approval: **AIIMS Delhi – HVAC (₹1.20 Cr)**, DLF Mall – HVAC (₹95 L), Reliance – HVAC (₹70 L) and Shapoorji Hub – FF (₹1.10 Cr). Total pending approval value ≈ ₹2.20 Cr across 27 projects.'
  if (s.includes('quotation') && (s.includes('follow') || s.includes('pending')))
    return 'Quotations needing follow-up: **QT-2045 DLF Mall (₹95 L, 7 days)** and QT-2048 Reliance (₹70 L). 48 quotations are pending overall.'
  if (s.includes('performing') || s.includes('best'))
    return 'Top performer this month is **Rahul Sharma** at 96% of target (₹48 L), followed by Neha Singh at 92% (₹46 L).'
  if (s.includes('15 day') || s.includes('not progress') || s.includes('stuck'))
    return 'Projects with no movement in 15+ days: **Godrej Garden City – PHE** (stuck at enquiry stage, 20 days). One alert is flagged Medium priority.'
  if (s.includes('pipeline'))
    return 'Current sales pipeline is **₹8.75 Cr** (+22%). Funnel: 246 Leads → 168 Projects → 97 Approvals → 72 Enquiries → 48 Quotations → 32 Orders.'
  if (s.includes('not been contacted') || s.includes('recently'))
    return 'Customers without recent contact: **Voltas Engineering** (inactive) and Hind Pipes & Fittings. Recommend assigning a follow-up task to the regional executive.'
  return "I'm the Castle AI Sales Manager (demo mode). I can answer from live application data once an LLM is connected. Try one of the suggested questions — those are wired to the current dataset."
}
