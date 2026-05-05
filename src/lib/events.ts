type Handler<T> = (payload: T) => void;

const handlers: Record<string, Handler<any>[]> = {};

export function on<T>(event: string, h: Handler<T>): void {
  (handlers[event] ||= []).push(h);
}

export function emit<T>(event: string, payload: T): void {
  for (const h of handlers[event] || []) {
    try { h(payload); } catch { /* swallow */ }
  }
}
