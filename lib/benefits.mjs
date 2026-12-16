export function money(value) {
  if (typeof value !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null
  const [whole, fraction = ''] = value.split('.')
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return cents <= 100_000_000 ? cents : null
}

export function compare(quoteA, quoteB, cash, assistance, confirmed) {
  const a = money(quoteA), b = money(quoteB), available = money(cash)
  const aid = confirmed ? money(assistance) : 0
  if (typeof confirmed !== 'boolean' || !a || !b || available === null || aid === null) return {invalid:true}
  return {
    difference: Math.abs(a - b),
    gaps: confirmed ? [a, b].map(price => Math.max(0, price - available - aid)) : null,
  }
}

export function validDate(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day.startsWith('0000')) return false
  const date = new Date(day + 'T00:00:00Z')
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === day
}
