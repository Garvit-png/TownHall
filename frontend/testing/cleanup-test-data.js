const { Client } = require('pg');

async function cleanupTestData() {
  const connectionString = process.env.DIRECT_URL || "postgresql://postgres.wyzhwbzdasoavoxoffxd:T0wnH@ll#V9x!Q7m@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres";
  
  const client = new Client({
    connectionString: connectionString
  });

  try {
    await client.connect();
    console.log('🔗 Connected to database\n');

    // Check current data
    const concernsCount = await client.query('SELECT COUNT(*) FROM concerns');
    const commentsCount = await client.query('SELECT COUNT(*) FROM comments');
    const votesCount = await client.query('SELECT COUNT(*) FROM votes');
    const usersCount = await client.query('SELECT COUNT(*) FROM users');

    console.log('📊 Current Data:');
    console.log(`   Concerns: ${concernsCount.rows[0].count}`);
    console.log(`   Comments: ${commentsCount.rows[0].count}`);
    console.log(`   Votes: ${votesCount.rows[0].count}`);
    console.log(`   Users: ${usersCount.rows[0].count}`);
    console.log('\n🗑️  Cleaning up test data...\n');

    // Delete all test data (cascading will handle foreign keys)
    await client.query('DELETE FROM votes');
    console.log('   ✅ Deleted all votes');
    
    await client.query('DELETE FROM comments');
    console.log('   ✅ Deleted all comments');
    
    await client.query('DELETE FROM concerns');
    console.log('   ✅ Deleted all concerns');
    
    await client.query('DELETE FROM users WHERE role != $1', ['ADMIN']);
    console.log('   ✅ Deleted test users (kept admin)');

    // Verify cleanup
    const newConcernsCount = await client.query('SELECT COUNT(*) FROM concerns');
    const newCommentsCount = await client.query('SELECT COUNT(*) FROM comments');
    const newVotesCount = await client.query('SELECT COUNT(*) FROM votes');
    const remainingUsers = await client.query('SELECT COUNT(*) FROM users');

    console.log('\n✨ Cleanup Complete!\n');
    console.log('📊 Final Data:');
    console.log(`   Concerns: ${newConcernsCount.rows[0].count}`);
    console.log(`   Comments: ${newCommentsCount.rows[0].count}`);
    console.log(`   Votes: ${newVotesCount.rows[0].count}`);
    console.log(`   Users: ${remainingUsers.rows[0].count} (admin only)`);
    
    console.log('\n✅ Database is clean and ready for production!');
    console.log('🎯 Real student data can now be added.\n');

  } catch (error) {
    console.error('❌ Error cleaning up data:', error);
  } finally {
    await client.end();
  }
}

cleanupTestData();
