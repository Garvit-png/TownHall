const { Client } = require('pg');

const ADMIN_EMAIL = 'garvit.g25166@nst.rishihood.edu.in';

const commentTemplates = [
  "This is a genuine concern that needs immediate attention.",
  "I completely agree with this. It's affecting many students.",
  "Has anyone from administration responded to this yet?",
  "Same problem in our block too. Very frustrating!",
  "This has been going on for too long. Please fix it ASAP.",
  "Thank you for raising this issue. Hope we get a solution soon.",
  "Experiencing the same thing. It's really inconvenient.",
  "Is there any update on this? Anyone heard back?",
  "This needs to be escalated to higher management.",
  "Strongly support this concern. It's affecting our daily routine.",
  "We appreciate your concerns. Our team is looking into this matter and will provide updates soon.",
  "Thank you for bringing this to our attention. We are working on a solution.",
  "This issue has been forwarded to the concerned department. We'll update you shortly.",
  "We understand your frustration. Please give us some time to resolve this properly.",
];

async function seedComments() {
  const connectionString = process.env.DIRECT_URL || "postgresql://postgres.wyzhwbzdasoavoxoffxd:T0wnH@ll#V9x!Q7m@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres";
  
  const client = new Client({
    connectionString: connectionString
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Get all concerns with comment_count > 0
    const concernsResult = await client.query(
      'SELECT id, title, comment_count FROM concerns WHERE comment_count > 0 ORDER BY created_at'
    );

    console.log(`Found ${concernsResult.rows.length} concerns with comment counts`);

    for (const concern of concernsResult.rows) {
      const targetCount = concern.comment_count;
      
      // Check existing comments
      const existingResult = await client.query(
        'SELECT COUNT(*) FROM comments WHERE concern_id = $1',
        [concern.id]
      );
      const existingCount = parseInt(existingResult.rows[0].count);

      if (existingCount >= targetCount) {
        console.log(`✓ ${concern.title.substring(0, 40)}... already has ${existingCount} comments`);
        continue;
      }

      const needed = targetCount - existingCount;
      console.log(`Adding ${needed} comments to: ${concern.title.substring(0, 40)}...`);

      // Add comments
      for (let i = 0; i < needed; i++) {
        const isAdmin = i === 0; // First comment is from admin
        const email = isAdmin ? ADMIN_EMAIL : `student${Math.floor(Math.random() * 100)}@rishihood.edu.in`;
        const content = isAdmin 
          ? commentTemplates[Math.floor(Math.random() * 4) + 10] // Admin templates
          : commentTemplates[Math.floor(Math.random() * 10)]; // User templates

        // Create comment with a timestamp spread over last few days
        const daysAgo = Math.floor(Math.random() * 7);
        const hoursAgo = Math.floor(Math.random() * 24);
        
        await client.query(
          `INSERT INTO comments (concern_id, user_email, content, created_at)
           VALUES ($1, $2, $3, NOW() - INTERVAL '${daysAgo} days ${hoursAgo} hours')`,
          [concern.id, email, content]
        );
      }
    }

    console.log('\n✅ Comments seeded successfully!');

  } catch (error) {
    console.error('Error seeding comments:', error);
  } finally {
    await client.end();
  }
}

seedComments();
