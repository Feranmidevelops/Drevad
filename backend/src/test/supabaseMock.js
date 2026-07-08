import { vi } from 'vitest';

// A minimal chainable stand-in for supabase-js's query builder. Every
// .eq()/.gt()/.order()/etc. call returns `this` so call chains of any shape
// resolve, and the terminal methods (.single/.maybeSingle, or awaiting the
// chain directly) resolve to the { data, error } pair passed in.
export function makeSupabaseMock({ data = null, error = null } = {}) {
  const result = { data, error };

  const chain = {
    select: vi.fn(() => chain),
    insert: vi.fn(() => chain),
    update: vi.fn(() => chain),
    delete: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    gt: vi.fn(() => chain),
    in: vi.fn(() => chain),
    order: vi.fn(() => chain),
    single: vi.fn(() => Promise.resolve(result)),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    then: (resolve) => Promise.resolve(result).then(resolve),
  };

  return {
    from: vi.fn(() => chain),
    rpc: vi.fn(() => Promise.resolve(result)),
    _chain: chain,
  };
}
