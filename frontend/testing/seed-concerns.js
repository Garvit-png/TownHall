// Seed 40 realistic concerns into database
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL?.replace('?pgbouncer=true', ''),
  ssl: { rejectUnauthorized: false }
});

const categories = [
  'ADMINISTRATION', 'INFRASTRUCTURE', 'ACADEMICS', 'HOSTEL', 
  'FOOD', 'TRANSPORT', 'LIBRARY', 'SPORTS', 'EVENTS', 'OTHER'
];

const concerns = [
  { title: 'Campus WiFi is extremely slow in hostels', desc: 'The internet speed drops to almost zero after 8 PM. Students cannot attend online classes or submit assignments on time.', category: 'INFRASTRUCTURE' },
  { title: 'Library closes too early on weekends', desc: 'Library closes at 6 PM on weekends but many students need to study late. Please extend hours till 10 PM.', category: 'LIBRARY' },
  { title: 'Mess food quality has decreased significantly', desc: 'The food quality in mess has gone down. Often food is cold, stale, or not properly cooked. Need better quality control.', category: 'FOOD' },
  { title: 'Need more parking space for two wheelers', desc: 'Parking area is always full. Students have to park far away which is unsafe at night.', category: 'INFRASTRUCTURE' },
  { title: 'Gym equipment is outdated and broken', desc: 'Most gym equipment is broken or very old. Treadmills dont work, weights are missing. Need urgent replacement.', category: 'SPORTS' },
  { title: 'AC not working in Block A classrooms', desc: 'ACs in Block A have been broken for 2 weeks. It is extremely hot and difficult to focus in class.', category: 'INFRASTRUCTURE' },
  { title: 'Need more bus frequency to metro station', desc: 'Only 2 buses run to metro station per day. Students miss classes due to transportation issues.', category: 'TRANSPORT' },
  { title: 'Hostel hot water supply is inconsistent', desc: 'Hot water is available only for 1 hour in morning. Need extended timings especially in winter.', category: 'HOSTEL' },
  { title: 'Campus security needs improvement', desc: 'Outsiders enter campus easily. Security guards are often not at gates. Safety concern for students.', category: 'ADMINISTRATION' },
  { title: 'Need more variety in mess menu', desc: 'Same food items repeat every week. Students are tired of eating same things. Please add variety.', category: 'FOOD' },
  { title: 'Washrooms in academic block are dirty', desc: 'Washrooms are not cleaned regularly. No soap or tissue paper. Very unhygienic conditions.', category: 'INFRASTRUCTURE' },
  { title: 'Library needs more study tables', desc: 'All tables are always occupied. Students have to sit on floor. Need more seating capacity.', category: 'LIBRARY' },
  { title: 'Medical room is closed most of the time', desc: 'Medical room timings are not followed. Doctor is unavailable when needed. Medical emergencies are not handled properly.', category: 'ADMINISTRATION' },
  { title: 'Sports ground needs maintenance', desc: 'Football ground is full of stones and uneven. Cricket pitch is damaged. Need proper maintenance.', category: 'SPORTS' },
  { title: 'Vending machines are always empty', desc: 'All vending machines run out of stock by afternoon. Need regular refilling.', category: 'FOOD' },
  { title: 'Hostel elevator breaks down frequently', desc: 'Elevator in hostel breaks down 2-3 times a week. Students have to climb 5 floors with heavy bags.', category: 'HOSTEL' },
  { title: 'Need more power backup in campus', desc: 'Power cuts are frequent and backup does not last. Affects online classes and assignments.', category: 'INFRASTRUCTURE' },
  { title: 'Career counseling services are inadequate', desc: 'Career cell is not helpful. No proper guidance for placements or internships. Need improvement.', category: 'ADMINISTRATION' },
  { title: 'Need laundry service in hostel', desc: 'No laundry facility in hostel. Students struggle to wash clothes. Please provide laundry service.', category: 'HOSTEL' },
  { title: 'Canteen prices are too high', desc: 'Canteen food is expensive compared to outside. Students cannot afford daily. Need reasonable pricing.', category: 'FOOD' },
  { title: 'Need common room with TV in hostel', desc: 'No common entertainment space in hostel. Students need a common room with TV for relaxation.', category: 'HOSTEL' },
  { title: 'Lab equipment is insufficient', desc: 'Computer lab has only 30 PCs for 60 students. Physics lab lacks basic equipment. Need more resources.', category: 'ACADEMICS' },
  { title: 'Admission office response is very slow', desc: 'Admission queries take weeks to get response. Office staff is not helpful. Need better service.', category: 'ADMINISTRATION' },
  { title: 'Need bike repair shop in campus', desc: 'Nearest bike repair shop is 5km away. Students face issues when bike breaks down. Need on-campus service.', category: 'TRANSPORT' },
  { title: 'Green spaces need maintenance', desc: 'Garden and lawns are not maintained. Plants are dying, grass is overgrown. Need regular gardening.', category: 'INFRASTRUCTURE' },
  { title: 'Need ATM inside campus', desc: 'Nearest ATM is outside campus. Students face issues withdrawing cash. Please install ATM.', category: 'ADMINISTRATION' },
  { title: 'Sports equipment not available', desc: 'No badminton rackets, cricket bats available. Students want to play but no equipment provided.', category: 'SPORTS' },
  { title: 'Need printing facility in library', desc: 'No printing or photocopying facility in library. Students have to go outside for assignments.', category: 'LIBRARY' },
  { title: 'Hostel mattresses are very old', desc: 'Mattresses are torn and uncomfortable. Many students have back pain. Need replacement.', category: 'HOSTEL' },
  { title: 'Need better lighting in campus at night', desc: 'Many areas are very dark at night. Safety concern especially for female students. Need more lights.', category: 'INFRASTRUCTURE' },
  { title: 'Exam schedule clashes frequently', desc: 'Exam dates are announced late and often clash. Students get less preparation time. Need proper planning.', category: 'ACADEMICS' },
  { title: 'Need more water coolers in campus', desc: 'Only 3-4 water coolers for entire campus. Long queues in summer. Need more water points.', category: 'INFRASTRUCTURE' },
  { title: 'Mental health counseling not available', desc: 'No counselor or mental health support. Students facing stress have nowhere to go. Urgent need.', category: 'ADMINISTRATION' },
  { title: 'Need fest and cultural events', desc: 'No cultural events or fests organized. Campus life is boring. Need more activities for students.', category: 'EVENTS' },
  { title: 'Placement cell needs improvement', desc: 'Very few companies come for campus placements. No training for interviews. Need better placement support.', category: 'ADMINISTRATION' },
  { title: 'Need better internet speed in classrooms', desc: 'WiFi in classrooms is very slow. Online resources cannot be accessed during lectures.', category: 'INFRASTRUCTURE' },
  { title: 'Library books are outdated', desc: 'Most reference books are 10+ years old. Need latest editions and more variety.', category: 'LIBRARY' },
  { title: 'Need campus shuttle service', desc: 'Campus is spread out. Walking between blocks takes 15 minutes. Need internal shuttle.', category: 'TRANSPORT' },
  { title: 'Hostel noise levels are too high', desc: 'No noise regulations in hostel. Students cannot study due to loud music and parties. Need rules.', category: 'HOSTEL' },
  { title: 'Need entrepreneurship cell', desc: 'No support for student startups. Need incubation center and mentorship for entrepreneurs.', category: 'ADMINISTRATION' },
];

async function seed() {
  try {
    console.log('🌱 Seeding 40 concerns into database...\n');
    
    for (let i = 0; i < concerns.length; i++) {
      const c = concerns[i];
      const votes = Math.floor(Math.random() * 150); // Random votes 0-150
      const comments = Math.floor(Math.random() * 30); // Random comments 0-30
      
      await pool.query(
        `INSERT INTO concerns (id, title, description, category, author_email, status, vote_count, comment_count, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() - INTERVAL '${i} days')
         ON CONFLICT (id) DO NOTHING`,
        [
          `seed-concern-${i + 1}`,
          c.title,
          c.desc,
          c.category,
          'student@rishihood.edu.in',
          i < 5 ? 'RESOLVED' : i < 10 ? 'IN_PROGRESS' : i < 15 ? 'UNDER_REVIEW' : 'OPEN',
          votes,
          comments
        ]
      );
      
      console.log(`✓ [${i + 1}/40] ${c.title.substring(0, 50)}... (${votes} votes)`);
    }
    
    console.log('\n✅ Successfully seeded 40 concerns!');
    console.log('📊 Status distribution:');
    console.log('   • Resolved: 5');
    console.log('   • In Progress: 5');
    console.log('   • Under Review: 5');
    console.log('   • Open: 25');
    
    await pool.end();
  } catch (err) {
    console.error('❌ Error seeding:', err.message);
    process.exit(1);
  }
}

seed();
