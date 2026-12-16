const g = globalThis as Record<string, any>;
if (typeof g.self === 'undefined') {
  g.self = g;
}
