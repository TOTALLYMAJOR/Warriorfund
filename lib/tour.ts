// All tour examples use the same fictional review date, independent of the device clock.
export const reviewDate = '2026-12-08'

export function reminder(due: string, lead: number) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(due) || !Number.isInteger(lead) || lead < 0 || lead > 30) return null
  const time = Date.parse(due + 'T00:00:00Z')
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== due) return null
  const alert = new Date(time - lead * 86400000).toISOString().slice(0, 10)
  return alert < reviewDate ? null : { due, lead, alert }
}

export function compareBill(bill: string, share: string, paid: string, matched: boolean) {
  if (!matched) return null
  const inputs = [bill, share, paid]
  if (!inputs.every(s => /^\d{1,8}(\.\d{1,2})?$/.test(s))) return null
  const [a, b, payment] = inputs.map(s => Math.round(Number(s) * 100))
  return { provider: a - payment, insurer: b - payment, difference: Math.abs(a - b), credit: payment > Math.min(a,b) }
}

export function inventory(linked: boolean) {
  const items = [
    { name: 'Reading chair', cents: 68000, proof: linked ? 'Receipt linked' : 'Receipt missing', linked },
    { name: 'Floor lamp', cents: 8500, proof: 'Photo linked', linked: true }
  ]
  return { items, total: items.reduce((n, x) => n + x.cents, 0), missing: items.filter(x => !x.linked).length }
}
