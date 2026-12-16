// Product Item Master + requirement extraction + auto-quotation engine.
// Castle Valves predefined catalog with prices; an enquiry's parsed
// requirement is matched against it to auto-build a branded quotation.
import { getEnquiry, type Enquiry } from './index'

// ---------------------------------------------------------------- Item master
export interface CatalogItem {
  code: string
  category: string          // valve family, e.g. "Butterfly Valve"
  name: string              // full catalogue description
  dn: number                // nominal bore, mm (0 = not size-specific)
  pn: string                // pressure rating
  body: string              // body material
  trim: string              // disc / seat / trim
  ends: string              // end connection
  operation: string         // lever / gear / actuator …
  uom: string
  unitPrice: number         // ₹ per unit (list)
  hsn: string
  leadDays: number
}

// Pricing grows with bore; representative Indian valve list prices.
export const catalog: CatalogItem[] = [
  // Butterfly valves
  { code: 'BV-DN80-CI',  category: 'Butterfly Valve', name: 'Butterfly Valve DN80, Wafer, CI Body, SS Disc',  dn: 80,  pn: 'PN16', body: 'CI',   trim: 'SS304 disc, EPDM seat', ends: 'Wafer',   operation: 'Lever',    uom: 'No', unitPrice: 9800,   hsn: '8481', leadDays: 14 },
  { code: 'BV-DN150-CI', category: 'Butterfly Valve', name: 'Butterfly Valve DN150, Wafer, CI Body, SS Disc', dn: 150, pn: 'PN16', body: 'CI',   trim: 'SS304 disc, EPDM seat', ends: 'Wafer',   operation: 'Lever',    uom: 'No', unitPrice: 19500,  hsn: '8481', leadDays: 14 },
  { code: 'BV-DN200-CI', category: 'Butterfly Valve', name: 'Butterfly Valve DN200, Wafer, CI Body, SS Disc', dn: 200, pn: 'PN16', body: 'CI',   trim: 'SS304 disc, EPDM seat', ends: 'Wafer',   operation: 'Lever',    uom: 'No', unitPrice: 28500,  hsn: '8481', leadDays: 21 },
  { code: 'BV-DN300-CI', category: 'Butterfly Valve', name: 'Butterfly Valve DN300, Wafer, CI Body, SS Disc', dn: 300, pn: 'PN16', body: 'CI',   trim: 'SS304 disc, EPDM seat', ends: 'Wafer',   operation: 'Gear',     uom: 'No', unitPrice: 52000,  hsn: '8481', leadDays: 28 },
  // Gate valves
  { code: 'GT-DN150-CS', category: 'Gate Valve',      name: 'Gate Valve DN150, PN25, WCB Body, Flanged',     dn: 150, pn: 'PN25', body: 'WCB',  trim: 'SS13% trim',           ends: 'Flanged', operation: 'Handwheel', uom: 'No', unitPrice: 42000,  hsn: '8481', leadDays: 28 },
  { code: 'GT-DN300-CS', category: 'Gate Valve',      name: 'Gate Valve DN300, PN25, WCB Body, Gear Operated', dn: 300, pn: 'PN25', body: 'WCB',  trim: 'SS13% trim',          ends: 'Flanged', operation: 'Gear',     uom: 'No', unitPrice: 86000,  hsn: '8481', leadDays: 35 },
  // Ball valves
  { code: 'BL-DN50-SS',  category: 'Ball Valve',      name: 'Ball Valve DN50, Full Bore, SS316, Flanged',    dn: 50,  pn: 'PN40', body: 'SS316', trim: 'SS316 ball, PTFE seat', ends: 'Flanged', operation: 'Lever',    uom: 'No', unitPrice: 11800,  hsn: '8481', leadDays: 18 },
  { code: 'BL-DN100-SS', category: 'Ball Valve',      name: 'Ball Valve DN100, Full Bore, SS316, UL/FM',     dn: 100, pn: 'PN40', body: 'SS316', trim: 'SS316 ball, PTFE seat', ends: 'Flanged', operation: 'Lever',    uom: 'No', unitPrice: 21500,  hsn: '8481', leadDays: 21 },
  // Lined ball valve
  { code: 'LB-DN80-PFA', category: 'Lined Ball Valve', name: 'Lined Ball Valve DN80, PFA Lined, SS316, Flanged', dn: 80, pn: 'PN16', body: 'SS316', trim: 'PFA lined ball & seat', ends: 'Flanged', operation: 'Lever',   uom: 'No', unitPrice: 43500,  hsn: '8481', leadDays: 30 },
  // Check valves
  { code: 'CK-DN150-CI', category: 'Check Valve',     name: 'Check Valve DN150, Dual Plate, CI, Wafer',      dn: 150, pn: 'PN16', body: 'CI',   trim: 'SS plates, spring',    ends: 'Wafer',   operation: '—',        uom: 'No', unitPrice: 15800,  hsn: '8481', leadDays: 18 },
  { code: 'CK-DN200-CI', category: 'Check Valve',     name: 'Check Valve DN200, Dual Plate, CI, Wafer',      dn: 200, pn: 'PN16', body: 'CI',   trim: 'SS plates, spring',    ends: 'Wafer',   operation: '—',        uom: 'No', unitPrice: 24500,  hsn: '8481', leadDays: 18 },
  // Sluice valves
  { code: 'SL-DN300-CI', category: 'Sluice Valve',    name: 'Sluice Valve DN300, PN10, CI, Resilient Seated', dn: 300, pn: 'PN10', body: 'CI',  trim: 'EPDM resilient wedge', ends: 'Flanged', operation: 'Handwheel', uom: 'No', unitPrice: 74000,  hsn: '8481', leadDays: 35 },
  { code: 'SL-DN400-CI', category: 'Sluice Valve',    name: 'Sluice Valve DN400, PN10, CI, Resilient Seated', dn: 400, pn: 'PN10', body: 'CI',  trim: 'EPDM resilient wedge', ends: 'Flanged', operation: 'Handwheel', uom: 'No', unitPrice: 112000, hsn: '8481', leadDays: 42 },
  // PICV
  { code: 'PICV-DN50',   category: 'PICV',            name: 'PICV DN50, Pressure Independent, Brass, w/ Actuator', dn: 50, pn: 'PN16', body: 'Brass', trim: 'Pressure independent cartridge', ends: 'Threaded', operation: 'Actuator', uom: 'No', unitPrice: 15200, hsn: '8481', leadDays: 25 },
  // Fire hydrant
  { code: 'FH-GM-IS5290', category: 'Fire Hydrant Valve', name: 'Fire Hydrant Valve, GM Body, Flanged, IS 5290', dn: 80, pn: 'PN16', body: 'GM',  trim: 'GM seat',              ends: 'Flanged', operation: 'Handwheel', uom: 'No', unitPrice: 16400, hsn: '8481', leadDays: 20 },
  // Accessories
  { code: 'AC-FLG-SET',  category: 'Accessory',       name: 'Companion Flanges, Gaskets & Fasteners (per joint set)', dn: 0, pn: '—', body: '—', trim: '—',           ends: '—',       operation: '—',        uom: 'Set', unitPrice: 2200, hsn: '7307', leadDays: 10 },
]

export const categories = Array.from(new Set(catalog.map((c) => c.category)))

export function fmtPrice(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`
}

// ---------------------------------------------------------- Requirement extract
export interface Requirement {
  valveType: string
  dn: number | null
  pn: string | null
  body: string | null
  operation: string | null
  qty: number
  raw: string
}

const VALVE_FAMILIES = [
  'Lined Ball Valve', 'Butterfly Valve', 'Gate Valve', 'Ball Valve',
  'Check Valve', 'Sluice Valve', 'Fire Hydrant Valve', 'PICV',
]
const BODY_WORDS: Record<string, string> = {
  'ss316': 'SS316', 'ss304': 'SS304', 'wcb': 'WCB', 'ci ': 'CI', 'c.i': 'CI',
  'cast iron': 'CI', 'brass': 'Brass', 'gm ': 'GM', 'gun metal': 'GM', 'pfa': 'SS316',
}
const OP_WORDS = ['gear', 'lever', 'actuator', 'handwheel', 'pneumatic', 'electric']

/** Parse an enquiry's product + specs text into a structured requirement. */
export function extractRequirement(enq: Enquiry): Requirement {
  const text = `${enq.product} ${enq.specs}`
  const low = text.toLowerCase()
  const valveType = VALVE_FAMILIES.find((f) => low.includes(f.toLowerCase())) ?? 'Valve (unspecified)'
  const dnMatch = low.match(/dn\s*(\d+)/)
  const pnMatch = text.match(/PN\s*\d+/i)
  const body = Object.entries(BODY_WORDS).find(([k]) => low.includes(k))?.[1] ?? null
  const operation = OP_WORDS.find((o) => low.includes(o)) ?? null
  return {
    valveType,
    dn: dnMatch ? Number(dnMatch[1]) : null,
    pn: pnMatch ? pnMatch[0].toUpperCase().replace(/\s+/g, '') : null,
    body,
    operation: operation ? operation[0].toUpperCase() + operation.slice(1) : null,
    qty: enq.qty || 0,
    raw: text,
  }
}

// ---------------------------------------------------------------- Item matching
export interface MatchResult {
  item: CatalogItem | null
  score: number           // 0–100 confidence
  reason: string
}

/** Match a requirement against the item master, best candidate first. */
export function matchItem(req: Requirement): MatchResult {
  const fam = catalog.filter((c) => c.category.toLowerCase() === req.valveType.toLowerCase())
  if (!fam.length) return { item: null, score: 0, reason: `No "${req.valveType}" in item master` }
  // Score each family item by DN proximity + body/pn match.
  const scored = fam.map((c) => {
    let s = 55 // base: family matched
    let notes: string[] = []
    if (req.dn != null) {
      if (c.dn === req.dn) { s += 30; notes.push(`DN${c.dn} exact`) }
      else { s += Math.max(0, 18 - Math.abs(c.dn - req.dn) / 10); notes.push(`nearest DN${c.dn}`) }
    }
    if (req.body && c.body === req.body) { s += 8; notes.push(req.body) }
    if (req.pn && c.pn.replace(/\s+/g, '') === req.pn) { s += 7; notes.push(c.pn) }
    return { c, s: Math.min(100, Math.round(s)), notes }
  })
  scored.sort((a, b) => b.s - a.s)
  const top = scored[0]
  return {
    item: top.c,
    score: top.s,
    reason: top.c.dn === req.dn || req.dn == null ? `Matched on ${['family', ...top.notes].join(', ')}` : `Closest in family — ${top.notes.join(', ')}`,
  }
}

// ---------------------------------------------------------------- Quotation
export interface QuoteLine {
  code: string
  description: string
  hsn: string
  qty: number
  uom: string
  rate: number
  matchScore?: number
}
export interface QuotationDoc {
  number: string
  date: string
  validityDays: number
  enquiryId: string
  customer: string
  contactName: string
  city: string
  email: string
  salesperson: string
  salesEmail: string
  lines: QuoteLine[]
  gstPct: number
  freightPct: number
  notes: string[]
}

const GST_PCT = 18
const FREIGHT_PCT = 2

export const quoteTerms = [
  'Prices are Ex-works, exclusive of GST @18% shown above.',
  'Freight charged at actuals (≈2% indicated).',
  'Payment: 30% advance along with PO, balance against proforma before dispatch.',
  'Delivery: as per lead time against each item, from date of technically & commercially clear PO.',
  'Validity: 30 days from the date of this quotation.',
  'Warranty: 12 months from supply against manufacturing defects.',
]

let quoteSeq = 480

/** Auto-build a quotation from an enquiry by matching the item master. */
export function buildQuotation(enq: Enquiry): QuotationDoc {
  const req = extractRequirement(enq)
  const match = matchItem(req)
  const lines: QuoteLine[] = []
  if (match.item) {
    lines.push({
      code: match.item.code,
      description: match.item.name,
      hsn: match.item.hsn,
      qty: req.qty || 1,
      uom: match.item.uom,
      rate: match.item.unitPrice,
      matchScore: match.score,
    })
    // Auto-add companion flange set for flanged/wafer valves.
    const acc = catalog.find((c) => c.code === 'AC-FLG-SET')!
    if (/Flanged|Wafer/i.test(match.item.ends)) {
      lines.push({ code: acc.code, description: acc.name, hsn: acc.hsn, qty: req.qty || 1, uom: acc.uom, rate: acc.unitPrice })
    }
  }
  const mm = String(new Date().getMonth() + 1).padStart(2, '0')
  const yy = String(new Date().getFullYear()).slice(2)
  return {
    number: `CV/QTN/${yy}${mm}/${++quoteSeq}`,
    date: new Date().toISOString().slice(0, 10),
    validityDays: 30,
    enquiryId: enq.id,
    customer: enq.customer,
    contactName: enq.contactName,
    city: enq.city,
    email: enq.email,
    salesperson: enq.salesperson,
    salesEmail: enq.salesEmail,
    lines,
    gstPct: GST_PCT,
    freightPct: FREIGHT_PCT,
    notes: quoteTerms,
  }
}

export function buildQuotationById(enquiryId: string): QuotationDoc | null {
  const enq = getEnquiry(enquiryId)
  return enq ? buildQuotation(enq) : null
}

export interface QuoteTotals {
  subtotal: number
  freight: number
  taxable: number
  gst: number
  grand: number
}
export function quoteTotals(lines: QuoteLine[], gstPct = GST_PCT, freightPct = FREIGHT_PCT): QuoteTotals {
  const subtotal = lines.reduce((s, l) => s + l.qty * l.rate, 0)
  const freight = Math.round((subtotal * freightPct) / 100)
  const taxable = subtotal + freight
  const gst = Math.round((taxable * gstPct) / 100)
  return { subtotal, freight, taxable, gst, grand: taxable + gst }
}
