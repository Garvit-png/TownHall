// Load Testing Script - Simulates worst case scenarios
// Run with: node test-load.js

const BASE_URL = 'http://localhost:3000';

// Simulate concurrent requests
async function testEndpoint(name, url, concurrent = 10) {
  console.log(`\n🔥 Testing: ${name}`);
  console.log(`   Concurrent requests: ${concurrent}`);
  
  const times = [];
  const promises = [];
  
  for (let i = 0; i < concurrent; i++) {
    const promise = (async () => {
      const start = Date.now();
      try {
        const res = await fetch(url);
        const data = await res.json();
        const time = Date.now() - start;
        times.push(time);
        return { success: data.success, time, status: res.status };
      } catch (err) {
        const time = Date.now() - start;
        times.push(time);
        return { success: false, time, error: err.message };
      }
    })();
    promises.push(promise);
  }
  
  const results = await Promise.all(promises);
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgTime = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2);
  const maxTime = Math.max(...times);
  const minTime = Math.min(...times);
  
  console.log(`   ✅ Successful: ${successful}/${concurrent}`);
  console.log(`   ❌ Failed: ${failed}/${concurrent}`);
  console.log(`   ⏱️  Avg time: ${avgTime}ms`);
  console.log(`   📊 Min/Max: ${minTime}ms / ${maxTime}ms`);
  
  if (failed > 0) {
    console.log(`   ⚠️  ERRORS:`);
    results.filter(r => !r.success).forEach((r, i) => {
      console.log(`      ${i+1}. ${r.error || `Status ${r.status}`}`);
    });
  }
  
  return { successful, failed, avgTime, maxTime };
}

async function runTests() {
  console.log('🚀 TownHall Load Testing - Worst Case Scenarios');
  console.log('=' .repeat(60));
  
  const results = {};
  
  // Test 1: GET Concerns (most common)
  results.getConcerns = await testEndpoint(
    'GET /api/concerns (100 concurrent)',
    `${BASE_URL}/api/concerns`,
    100
  );
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Test 2: Progress board
  results.progress = await testEndpoint(
    'GET /api/progress (50 concurrent)',
    `${BASE_URL}/api/progress`,
    50
  );
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Test 3: Admin concerns (heavy query)
  results.adminConcerns = await testEndpoint(
    'GET /api/admin/concerns (20 concurrent)',
    `${BASE_URL}/api/admin/concerns`,
    20
  );
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Test 4: Individual concern detail
  results.concernDetail = await testEndpoint(
    'GET /api/concerns/[id] (50 concurrent)',
    `${BASE_URL}/api/concerns/test-id`,
    50
  );
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  
  let totalFailed = 0;
  let worstEndpoint = null;
  let worstTime = 0;
  
  Object.entries(results).forEach(([key, data]) => {
    totalFailed += data.failed;
    if (data.maxTime > worstTime) {
      worstTime = data.maxTime;
      worstEndpoint = key;
    }
  });
  
  console.log(`\n🎯 Total Failed Requests: ${totalFailed}`);
  console.log(`⚠️  Slowest Endpoint: ${worstEndpoint} (${worstTime}ms)`);
  
  if (totalFailed > 0) {
    console.log('\n❌ ISSUES FOUND - Some requests failed!');
  } else if (worstTime > 5000) {
    console.log('\n⚠️  PERFORMANCE WARNING - Some requests > 5s');
  } else if (worstTime > 2000) {
    console.log('\n⚠️  PERFORMANCE NOTICE - Some requests > 2s (acceptable under load)');
  } else {
    console.log('\n✅ ALL TESTS PASSED - Performance is good!');
  }
  
  console.log('\n');
}

// Run tests
runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
