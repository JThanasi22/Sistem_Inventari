import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

dotenv.config();

const ADMIN = {
  name: 'Ilir',
  surname: 'Subashi',
  email: 'test@test.com',
  role: 'admin',
  status: 'active',
};

async function seedAdmin() {
  await connectDB();

  const existing = await User.countDocuments();
  if (existing > 0) {
    console.log(`Database already has ${existing} user(s). Skipping seed.`);
    process.exit(0);
  }

  const password = process.env.ADMIN_PASSWORD || 'changeme';
  const passwordHash = await bcrypt.hash(password, 10);

  await User.create({ ...ADMIN, passwordHash });

  console.log('Admin user created:');
  console.log(`  Email: ${ADMIN.email}`);
  console.log(`  Password: ${password}`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
