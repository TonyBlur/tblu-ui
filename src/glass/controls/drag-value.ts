/** Report each crossed step once, while the lens follows the continuous pointer. */
export function liveValue<T extends number | readonly [number, number]>(original: T) {
  let last = original
  return (next: T, emit: (value: T) => void) => {
    if (next === last || (typeof next !== 'number' && typeof last !== 'number' &&
      next[0] === last[0] && next[1] === last[1])) return
    last = next
    emit(next)
  }
}

export function snapValue(n: number, min: number, max: number, step: number) {
  if (n >= max) return max
  if (n <= min || !(step > 0)) return min
  const snapped = min + Math.round((n - min) / step) * step
  return Math.min(max, Math.max(min, Number(snapped.toPrecision(12))))
}
