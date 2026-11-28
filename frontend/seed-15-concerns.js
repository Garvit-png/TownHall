// Quick seed: Add 15 concerns to test pagination
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL?.replace('?pgbouncer=true', ''),
  ssl: { rejectUnauthorized: false }
});

const concerns = [
  { title: 'WiFi speed is very slow in library', desc: 'Students cannot download study materials. Speed drops to zero after 5 PM. Need faster internet.', category: 'INFRASTRUCTURE', votes: 145 },
  { title: 'Canteen food is too expensive', desc: 'A simple meal costs 150 rupees. Most students cannot afford daily. Please reduce prices or add affordable options.', category: 'FOOD', votes: 132 },
  { title: 'Need more parking for bikes', desc: 'Parking area is always full by 9 AM. Students park on road which is unsafe. Need more space.', category: 'INFRASTRUCTURE', votes: 98 },
  { title: 'Library should open on Sundays', desc: 'Many students want to study on weekends but library is closed. Please keep it open at least till 6 PM on Sundays.', category: 'LIBRARY', votes: 87 },
  { title: 'AC not working in Block C classrooms', desc: 'ACs have been broken for one month. It is too hot to focus in class. Please repair urgently.', category: 'INFRASTRUCTURE', votes: 156 },
  { title: 'Need bus service to metro station', desc: 'Nearest metro is 5km away. Many students miss classes due to transport issues. Please start shuttle service.', category: 'TRANSPORT', votes: 76 },
  { title: 'Hostel hot water timing should increase', desc: 'Hot water available only 6-7 AM and 6-7 PM. Need longer hours especially in winter mornings.', category: 'HOSTEL', votes: 112 },
  { title: 'Campus security needs improvement', desc: 'Outsiders enter campus easily. Gate security is not strict. Safety concern for all students.', category: 'ADMINISTRATION', votes: 134 },
  { title: 'Gym equipment is broken', desc: 'Most machines do not work. Treadmills broken, weights missing. Need replacement and maintenance.', category: 'SPORTS', votes: 89 },
  { title: 'Need variety in mess food menu', desc: 'Same dal-roti-sabzi every day. Students are tired of repetitive food. Add more variety please.', category: 'FOOD', votes: 167 },
  { title: 'Washrooms are not clean', desc: 'Academic block washrooms are dirty. No soap or tissue paper. Very unhygienic. Need daily cleaning.', category: 'INFRASTRUCTURE', votes: 143 },
  { title: 'Need more study tables in library', desc: 'All tables occupied by 10 AM. Students sit on floor to study. Please add more seating.', category: 'LIBRARY', votes: 95 },
  { title: 'Medical room timing is not proper', desc: 'Doctor comes only 11-1 PM. What if emergency happens at other times? Need full-time medical staff.', category: 'ADMINISTRATION', votes: 108 },
  { title: 'Sports ground needs maintenance', desc: 'Football field has stones and is uneven. Cricket pitch damaged. Very unsafe to play. Need repair.', category: 'SPORTS', votes: 72 },
  { title: 'Need common room with TV in hostel', desc: 'No entertainment or relaxation space in hostel. Students need common area with TV and games.', category: 'HOSTEL', votes: 118 },
];

async function seed() {
  try {
    console.log('🌱 Adding 15 concerns for pagination test...\n');
    
    for (let i = 0; i < concerns.length; i++) {
      const c = concerns[i];
      
      await pool.query(
        `INSERT INTO concerns (id, title, description, category, author_email, status, vote_count, comment_count, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() - INTERVAL '${i} hours')
         ON CONFLICT (id) DO NOTHING`,
        [
          `quick-concern-${i + 1}`,
          c.title,
          c.desc,
          c.category,
          'student@rishihood.edu.in',
          'OPEN',
          c.votes,
          Math.floor(Math.random() * 15)
        ]
      );
      
      console.log(`✓ [${i + 1}/15] ${c.title.substring(0, 60)}... (${c.votes} votes)`);
    }
    
    console.log('\n✅ Successfully added 15 concerns!');
    console.log('📊 All concerns have OPEN status');
    console.log('🗳️  Vote counts: 72 to 167 (sorted by votes)');
    console.log('\n🎯 Now refresh the page to see pagination!');
    console.log('   Expected: 3 pages (5 per page)');
    console.log('   - Page 1: Top 5 (highest votes)');
    console.log('   - Page 2: Next 5');
    console.log('   - Page 3: Last 5');
    
    await pool.end();
  } catch (err) {
    console.error('❌ Error seeding:', err.message);
    process.exit(1);
  }
}

seed();
