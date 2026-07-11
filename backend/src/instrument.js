import * as Sentry from '@sentry/node';

// Not configured in dev by default - error reporting is simply skipped
// (see app.js's guard around Sentry.setupExpressErrorHandler) rather than
// throwing when SENTRY_DSN is unset. Must be imported (and process.env
// populated via dotenv) before app.js creates the Express app - see
// server.js's import order.
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
  });
}
