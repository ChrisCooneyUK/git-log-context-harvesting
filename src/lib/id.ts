let counter = Date.now();

export function nextId(): number {
  counter += 1;
  return counter;
}

export function resetIdCounterForTests(): void {
  counter = Date.now();
}
