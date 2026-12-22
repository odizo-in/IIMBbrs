import connectDB from './db';
import { Admin, Event } from './models';
import { hashPassword } from './utils/auth';
import { chapterActivities } from '@/data/chapterActivities';

// Seeds only what is real: the first admin account and the chapter activities
// in src/data/chapterActivities.ts. Members, news, gallery, applications and
// inquiries are entered through the admin dashboard, never generated here.

function eventTypeFor(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('general') && t.includes('meeting')) return 'Annual General Meeting';
  if (t.includes('quiz')) return 'Quiz';
  if (t.includes('course') || t.includes('workshop')) return 'Technical Workshop';
  if (t.includes('raise') || t.includes('atm') || t.includes('conference')) return 'Conference';
  return 'Colloquium';
}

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

    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      await Event.insertMany(
        chapterActivities.map((a) => ({
          title: a.title,
          eventType: eventTypeFor(a.title),
          eventDate: new Date(`${a.date}T09:00:00Z`),
          venue: a.venue || 'Bhubaneswar',
          description: a.detail,
          status: 'Completed',
          isFeatured: false,
        }))
      );
      console.log(`Seeded ${chapterActivities.length} chapter events.`);
    } else {
      console.log('Events collection is not empty; left unchanged.');
    }

    console.log('Seeding finished.');
  } catch (err) {
    console.error('Database seeding error:', err);
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}
