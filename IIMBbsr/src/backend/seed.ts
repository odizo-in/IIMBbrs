import connectDB from './db';
import { Admin } from './models';
import { hashPassword } from './utils/auth';

// Seeds only the initial admin account when DEFAULT_ADMIN_EMAIL / DEFAULT_ADMIN_PASSWORD are set.
// Events, members, news, gallery, and inquiries are entered through the admin dashboard.

export async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await connectDB();
    console.log('Connected.');

    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

    if (adminEmail && adminPassword) {
      const existing = await Admin.findOne({ email: adminEmail });
      if (!existing) {
        await Admin.create({
          name: process.env.DEFAULT_ADMIN_NAME || 'Super Admin',
          email: adminEmail,
          password: await hashPassword(adminPassword),
          role: 'super_admin',
          designation: 'Administrator',
          isActive: true,
        });
        console.log(`Admin account created: ${adminEmail}`);
      } else {
        console.log('Admin account already exists.');
      }
    } else {
      console.log('DEFAULT_ADMIN_EMAIL / DEFAULT_ADMIN_PASSWORD not set; no admin account created.');
    }

    console.log('Seeding finished.');
  } catch (err) {
    console.error('Database seeding error:', err);
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}
