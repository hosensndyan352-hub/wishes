import 'dotenv/config';

export const isProduction = process.argv.includes('--production') || process.env.NODE_ENV === 'production';

function required(name: string, minLength = 1): string {
  const value = process.env[name]?.trim() ?? '';
  if (value.length < minLength) {
    throw new Error(`Environment variable ${name} is required (at least ${minLength} characters). See .env.example`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: required('DATABASE_URL'),
  sessionSecret: required('SESSION_SECRET', 32),
  adminPassword: required('ADMIN_PASSWORD', 10),
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProduction,
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  openaiApiKey: process.env.OPENAI_API_KEY?.trim() ?? '',
  openaiModel: process.env.OPENAI_MODEL?.trim() || 'gpt-5.4-mini',
  smtp: {
    host: process.env.SMTP_HOST?.trim() ?? '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER?.trim() ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim() || '',
  },
};

if (isProduction && !config.smtp.host) {
  throw new Error('SMTP_HOST is required in production to send verification codes.');
}
