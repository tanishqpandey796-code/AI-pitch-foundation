import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../constants/userRoles.js';

dotenv.config();

async function run() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const phone = process.env.ADMIN_PHONE;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !phone || !password) {
    console.error(
      'Missing admin provisioning env vars. Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, and ADMIN_PASSWORD in backend/.env.'
    );
    process.exit(1);
  }

  try {
    await connectDatabase();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log(`Admin account already exists for ${email}.`);
      await disconnectDatabase();
      process.exit(0);
    }

    await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash: password,
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    console.log(`Provisioned admin account for ${email}.`);
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Admin provisioning failed:', error.message);
    await disconnectDatabase();
    process.exit(1);
  }
}

run();
