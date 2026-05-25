import path from 'path';
import dotenv from 'dotenv';

dotenv.config({
  path: path.resolve(__dirname, '../../.env')
});

const must = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env variable: ${name}`);
  return value;
};

const config = {

  env: process.env.NODE_ENV || 'development',

  server: {
    port: Number(process.env.PORT || 5000)
  },

  db: {
    host:     must('DB_HOST'),
    port:     Number(process.env.DB_PORT || 5432),
    user:     must('DB_USER'),
    password: must('DB_PASSWORD'),
    database: must('DB_NAME')
  },

  jwt: {
    secret:    must('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },

  bcrypt: {
    cost: Number(process.env.BCRYPT_COST || 10)
  },

  otp: {
    length:      Number(process.env.AUTH_OTP_LENGTH       || 6),
    ttl:         Number(process.env.AUTH_OTP_TTL_MS       || 300000),
    maxAttempts: Number(process.env.AUTH_OTP_MAX_ATTEMPTS || 5)
  },

  billing: {
    pricePerKg: Number(process.env.PRICE_PER_KG || 5000)
  },

  booking: {
    durationMinutes: Number(process.env.WASH_DURATION_MINUTES    || 50),
    intervalMinutes: Number(process.env.BOOKING_INTERVAL_MINUTES || 10),
  },

  tables: {
    TB_USERS:            'tb_users',
    TB_TICKETS:          'tb_tickets',
    TB_BRANCHES:         'tb_branches',
    TB_MACHINES:         'tb_machines',
    TB_BOOKINGS:         'tb_bookings',
    TB_BOOKING_MACHINES: 'tb_booking_machines',
    TB_PAYMENTS:         'tb_payments',
    TB_PAYMENT_MACHINES: 'tb_payment_machines'
  },

  click: {
    serviceId:  Number(process.env.CLICK_SERVICE_ID  || 0),
    merchantId: Number(process.env.CLICK_MERCHANT_ID || 0),
    secretKey:  process.env.CLICK_SECRET_KEY         || 'test_secret',
  }
};

export default config;