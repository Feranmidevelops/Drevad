// Stub the env vars every config/service module reads at import time, so
// createApp() and its route tree can load without a real Supabase project
// or secrets. Tests that need a real supabase.from(...) response mock the
// client at config/supabase.js instead of hitting these values.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.REFRESH_TOKEN_TTL_DAYS = '30';
process.env.COOKIE_SAMESITE = 'lax';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
