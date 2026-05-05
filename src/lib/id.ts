// NOTE: only used by `games`. Players, sessions, ratings, tags, tournaments
// all derive ids from list length, which we know is wrong on delete + insert.
// Eventually we'd consolidate, but the data files are small enough today.
let counter = Date.now();

export function nextId(): number {
  counter += 1;
  return counter;
}

export function resetIdCounterForTests(): void {
  counter = Date.now();
}
