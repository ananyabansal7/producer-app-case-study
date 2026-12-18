// Same filter as the original filt(): business type, state and (where present) lead source.
export function filt<T extends { bt: string; st: string; src?: string }>(list: T[], f: { bt: string; st: string; src?: string }): T[] {
  return list.filter((x) => (f.bt === 'All types' || x.bt === f.bt) && (f.st === 'All states' || x.st === f.st) && (!f.src || f.src === 'All sources' || !x.src || x.src === f.src));
}
