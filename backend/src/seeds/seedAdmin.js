/**
 * Creates the bootstrap ADMIN account from environment variables.
 * Run once after MongoDB is available: `npm run seed`
 * No public registration — this is the intended way to provision the first admin.
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

import { env } from '../config/env.js';
import { User, ROLES } from '../models/User.js';

async function seed() {
  await mongoose.connect(env.mongoUri);

  const existing = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (existing) {
    console.log(`Admin already exists (${env.adminEmail}). Skipping.`);
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name: env.adminName,
    email: env.adminEmail.toLowerCase(),
    password: env.adminPassword,
    role: ROLES.ADMIN,
  });

  console.log(`Created ADMIN: ${env.adminEmail}`);
  console.log('Change the default password after first login in production.');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
