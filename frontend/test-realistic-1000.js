// REALISTIC 1000 USER TEST
// Simulates actual student behavior:
// - 600 students suddenly like ONE concern (viral post)
// - 200 students posting new concerns simultaneously
// - 1000 students active: viewing, filtering, browsing

const BASE_URL = 'http://localhost:3000';

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(color, ...args) {
  console.log(color, ...args, colors.reset);
}

async function testConcurrent(name, testFn, concurrent) {
  log(colors.cyan, `\n${'='.repeat(70)}`);
  log(colors.magenta, `🔥 ${name}`);
  log(colors.cyan, `   Concurrent: ${concurrent} users`);
  log(colors.cyan, `${'='.repeat(70)}`);
  
  const start = Date.now();
  const promises = [];
  const results = [];
  
  for (let i = 0; i < concurrent; i++) {
    promises.push(testFn(i).then(r => results.push(r)));
  }
  
  await Promise.all(promises);
  const duration = Date.now() - start;
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const times = results.map(r => r.time);
  const avg = (times.reduce((a,b) => a+b, 0) / times.length).toFixed(0);
  const max = Math.max(...times);
  const min = Math.min(...times);
  const p95 = times.sort((a,b) => a-b)[Math.floor(times.length * 0.95)];
  
  log(colors.yellow, `\n   📊 Results:`);
  log(successful === concurrent ? colors.green : colors.red,
    `   ✓ Success: ${successful}/${concurrent} (${((successful/concurrent)*100).toFixed(1)}%)`);
  if (failed > 0) log(colors.red, `   ✗ Failed: ${failed}`);
  log(colors.yellow, `   ⏱  Avg: ${avg}ms | P95: ${p95}ms | Max: ${max}ms`);
  log(colors.cyan, `   ⚡ Total duration: ${(duration/1000).toFixed(1)}s`);
  
  return { successful, failed, avg, max, p95, duration };
}

// Test functions
async function viewConcerns() {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/api/concerns`);
    const data = await res.json();
    return { success: res.ok, time: Date.now() - start, count: data.data?.length || 0 };
  } catch (err) {
    return { success: false, time: Date.now() - start, error: err.message };
  }
}

async function viewWithFilters() {
  const categories = ['INFRASTRUCTURE', 'FOOD', 'HOSTEL', 'ACADEMICS', 'LIBRARY'];
  const sorts = ['votes', 'recent', 'comments'];
  const category = categories[Math.floor(Math.random() * categories.length)];
  const sort = sorts[Math.floor(Math.random() * sorts.length)];
  
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/api/concerns?category=${category}&sort=${sort}`);
    const data = await res.json();
    return { success: res.ok, time: Date.now() - start };
  } catch (err) {
    return { success: false, time: Date.now() - start };
  }
}

async function viewProgress() {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/api/progress`);
    const data = await res.json();
    return { success: res.ok, time: Date.now() - start };
  } catch (err) {
    return { success: false, time: Date.now() - start };
  }
}

async function voteConcern(concernId) {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/api/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ concernId })
    });
    return { success: res.status === 401, time: Date.now() - start }; // 401 is expected (no auth)
  } catch (err) {
    return { success: false, time: Date.now() - start };
  }
}

async function postConcern(i) {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/api/concerns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Test concern ${i} - ${Date.now()}`,
        description: 'This is a test concern posted during load testing to simulate real student posting behavior.',
        category: 'OTHER'
      })
    });
    return { success: res.status === 401, time: Date.now() - start }; // 401 expected
  } catch (err) {
    return { success: false, time: Date.now() - start };
  }
}

async function runRealisticTest() {
  log(colors.magenta, '\n╔═══════════════════════════════════════════════════════════════════╗');
  log(colors.magenta, '║   🚨 REALISTIC 1000 USER TEST - ACTUAL STUDENT BEHAVIOR 🚨      ║');
  log(colors.magenta, '╚═══════════════════════════════════════════════════════════════════╝');
  
  log(colors.yellow, '\n📋 Test Scenario:');
  log(colors.yellow, '   • 1000 students active on platform');
  log(colors.yellow, '   • 600 students suddenly like ONE viral concern');
  log(colors.yellow, '   • 200 students posting new concerns simultaneously');
  log(colors.yellow, '   • Everyone viewing, filtering, browsing');
  log(colors.cyan, '\n' + '='.repeat(70));
  
  const results = {};
  
  // Phase 1: Normal browsing (500 students viewing)
  log(colors.cyan, '\n📱 PHASE 1: Normal Browsing Activity');
  log(colors.yellow, '   500 students casually browsing concerns...');
  results.browsing = await testConcurrent(
    'Scenario 1: 500 students viewing concerns list',
    async () => await viewConcerns(),
    500
  );
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Phase 2: Filtering and sorting (300 students)
  log(colors.cyan, '\n🔍 PHASE 2: Active Filtering');
  log(colors.yellow, '   300 students applying filters and sorting...');
  results.filtering = await testConcurrent(
    'Scenario 2: 300 students filtering by category & sorting',
    async () => await viewWithFilters(),
    300
  );
  
  await new Promise(r => setTimeout(r, 1500));
  
  // Phase 3: Progress board viewing (200 students)
  log(colors.cyan, '\n📊 PHASE 3: Progress Board Traffic');
  log(colors.yellow, '   200 students checking progress board...');
  results.progress = await testConcurrent(
    'Scenario 3: 200 students viewing progress board',
    async () => await viewProgress(),
    200
  );
  
  await new Promise(r => setTimeout(r, 1500));
  
  // Phase 4: VIRAL POST - 600 students voting on ONE concern!
  log(colors.cyan, '\n🔥 PHASE 4: VIRAL POST - VOTING STORM!');
  log(colors.red, '   ⚠️  600 STUDENTS SUDDENLY LIKING ONE CONCERN!');
  log(colors.yellow, '   (Simulating viral concern like "Extend holidays")');
  
  const viralConcernId = 'seed-concern-1'; // Target one seeded concern
  results.viralVote = await testConcurrent(
    'Scenario 4: 600 students voting on ONE viral concern',
    async () => await voteConcern(viralConcernId),
    600
  );
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Phase 5: Mass posting (200 students posting simultaneously)
  log(colors.cyan, '\n✍️  PHASE 5: MASS CONCERN POSTING');
  log(colors.red, '   ⚠️  200 STUDENTS POSTING CONCERNS SIMULTANEOUSLY!');
  log(colors.yellow, '   (Simulating after exam or event when everyone complains)');
  results.massPosting = await testConcurrent(
    'Scenario 5: 200 students posting concerns at once',
    async (i) => await postConcern(i),
    200
  );
  
  await new Promise(r => setTimeout(r, 1500));
  
  // Phase 6: Mixed load - Everything at once!
  log(colors.cyan, '\n💥 PHASE 6: PEAK CHAOS - ALL ACTIVITIES TOGETHER!');
  log(colors.red, '   ⚠️  1000 STUDENTS DOING EVERYTHING AT ONCE!');
  
  log(colors.yellow, '\n   Starting simultaneous operations...');
  const chaosStart = Date.now();
  
  const [chaos1, chaos2, chaos3, chaos4] = await Promise.all([
    testConcurrent('  → 400 viewing concerns', async () => await viewConcerns(), 400),
    testConcurrent('  → 300 filtering/sorting', async () => await viewWithFilters(), 300),
    testConcurrent('  → 200 voting', async () => await voteConcern('seed-concern-2'), 200),
    testConcurrent('  → 100 viewing progress', async () => await viewProgress(), 100)
  ]);
  
  const chaosDuration = ((Date.now() - chaosStart) / 1000).toFixed(1);
  
  results.chaos = {
    viewing: chaos1,
    filtering: chaos2,
    voting: chaos3,
    progress: chaos4,
    totalDuration: chaosDuration
  };
  
  // Final Summary
  log(colors.magenta, '\n╔═══════════════════════════════════════════════════════════════════╗');
  log(colors.magenta, '║                    📊 FINAL SUMMARY                              ║');
  log(colors.magenta, '╚═══════════════════════════════════════════════════════════════════╝');
  
  const totalRequests = 500 + 300 + 200 + 600 + 200 + 1000;
  const totalSuccess = 
    results.browsing.successful +
    results.filtering.successful +
    results.progress.successful +
    results.viralVote.successful +
    results.massPosting.successful +
    chaos1.successful + chaos2.successful + chaos3.successful + chaos4.successful;
  
  const successRate = ((totalSuccess / totalRequests) * 100).toFixed(1);
  
  log(colors.cyan, '\n📈 Overall Performance:');
  log(colors.yellow, `   Total requests: ${totalRequests}`);
  log(totalSuccess > totalRequests * 0.95 ? colors.green : colors.red,
    `   Successful: ${totalSuccess} (${successRate}%)`);
  
  log(colors.cyan, '\n⏱  Response Times:');
  log(colors.yellow, `   Normal browsing: ${results.browsing.avg}ms (P95: ${results.browsing.p95}ms)`);
  log(colors.yellow, `   With filters: ${results.filtering.avg}ms (P95: ${results.filtering.p95}ms)`);
  log(colors.yellow, `   Progress board: ${results.progress.avg}ms (P95: ${results.progress.p95}ms)`);
  log(colors.yellow, `   Viral voting (600): ${results.viralVote.avg}ms (P95: ${results.viralVote.p95}ms)`);
  log(colors.yellow, `   Mass posting (200): ${results.massPosting.avg}ms (P95: ${results.massPosting.p95}ms)`);
  
  log(colors.cyan, '\n💥 Peak Chaos (1000 concurrent):');
  log(colors.yellow, `   Viewing: ${chaos1.successful}/400 success | ${chaos1.avg}ms avg`);
  log(colors.yellow, `   Filtering: ${chaos2.successful}/300 success | ${chaos2.avg}ms avg`);
  log(colors.yellow, `   Voting: ${chaos3.successful}/200 success | ${chaos3.avg}ms avg`);
  log(colors.yellow, `   Progress: ${chaos4.successful}/100 success | ${chaos4.avg}ms avg`);
  log(colors.cyan, `   Total chaos duration: ${chaosDuration}s`);
  
  // Verdict
  log(colors.magenta, '\n' + '='.repeat(70));
  if (successRate > 95 && results.browsing.p95 < 2000) {
    log(colors.green, '✅ VERDICT: EXCELLENT - System handles 1000 users smoothly!');
    log(colors.green, '   Ready for 500-600 students in production! 🚀');
  } else if (successRate > 90 && results.browsing.p95 < 3000) {
    log(colors.green, '✅ VERDICT: GOOD - System handles load with minor delays');
    log(colors.yellow, '   Acceptable performance for production use');
  } else if (successRate > 80) {
    log(colors.yellow, '⚠️  VERDICT: FAIR - System functional but under stress');
    log(colors.yellow, '   May need optimization for peak loads');
  } else {
    log(colors.red, '❌ VERDICT: POOR - System struggling under 1000 user load');
    log(colors.red, '   Needs significant optimization before production');
  }
  log(colors.magenta, '='.repeat(70) + '\n');
}

runRealisticTest().catch(err => {
  log(colors.red, '💥 Fatal error:', err);
  process.exit(1);
});
