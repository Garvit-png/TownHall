const https = require('https');

const BASE_URL = 'https://townhall-ruddy.vercel.app';
const TOTAL_USERS = 1500; // Worst case: 1.5x expected load
const TEST_DURATION = 60000; // 1 minute stress test

// Test scenarios distribution
const SCENARIOS = {
  viewConcerns: 0.50,    // 50% viewing concerns (750 users)
  voting: 0.20,          // 20% voting (300 users)
  viewingDetails: 0.15,  // 15% viewing details (225 users)
  commenting: 0.08,      // 8% commenting (120 users)
  posting: 0.05,         // 5% posting new concerns (75 users)
  admin: 0.02,           // 2% admin portal (30 users)
};

const results = {
  total: 0,
  success: 0,
  failed: 0,
  errors: {},
  responseTimes: [],
  scenarios: {
    viewConcerns: { success: 0, failed: 0, times: [] },
    voting: { success: 0, failed: 0, times: [] },
    viewingDetails: { success: 0, failed: 0, times: [] },
    commenting: { success: 0, failed: 0, times: [] },
    posting: { success: 0, failed: 0, times: [] },
    admin: { success: 0, failed: 0, times: [] },
  }
};

// Simulate random concern IDs
const concernIds = Array.from({ length: 55 }, (_, i) => `concern-${i + 1}`);

function makeRequest(url, method = 'GET', data = null) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const urlObj = new URL(url);
    
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'User-Agent': 'TownHall-Load-Test',
      }
    };

    if (data) {
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
    }

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        const responseTime = Date.now() - startTime;
        resolve({
          success: res.statusCode >= 200 && res.statusCode < 400,
          statusCode: res.statusCode,
          responseTime,
          body
        });
      });
    });

    req.on('error', (error) => {
      const responseTime = Date.now() - startTime;
      resolve({
        success: false,
        statusCode: 0,
        responseTime,
        error: error.message
      });
    });

    req.setTimeout(30000, () => {
      req.destroy();
      resolve({
        success: false,
        statusCode: 0,
        responseTime: 30000,
        error: 'Timeout'
      });
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function simulateUser(userId, scenario) {
  let url, method = 'GET', data = null;
  let scenarioKey;

  const rand = Math.random();
  
  if (rand < SCENARIOS.viewConcerns) {
    // View concerns with pagination
    const page = Math.floor(Math.random() * 11) + 1; // 11 pages
    url = `${BASE_URL}/api/concerns?page=${page}&limit=5`;
    scenarioKey = 'viewConcerns';
  } else if (rand < SCENARIOS.viewConcerns + SCENARIOS.voting) {
    // Vote on random concern
    const concernId = concernIds[Math.floor(Math.random() * concernIds.length)];
    url = `${BASE_URL}/api/votes`;
    method = 'POST';
    data = { concernId };
    scenarioKey = 'voting';
  } else if (rand < SCENARIOS.viewConcerns + SCENARIOS.voting + SCENARIOS.viewingDetails) {
    // View concern detail
    const concernId = concernIds[Math.floor(Math.random() * concernIds.length)];
    url = `${BASE_URL}/api/concerns/${concernId}`;
    scenarioKey = 'viewingDetails';
  } else if (rand < SCENARIOS.viewConcerns + SCENARIOS.voting + SCENARIOS.viewingDetails + SCENARIOS.commenting) {
    // Fetch comments
    const concernId = concernIds[Math.floor(Math.random() * concernIds.length)];
    url = `${BASE_URL}/api/comments?concernId=${concernId}`;
    scenarioKey = 'commenting';
  } else if (rand < 1 - SCENARIOS.admin) {
    // Post new concern (will fail without auth, but tests endpoint)
    url = `${BASE_URL}/api/concerns`;
    method = 'POST';
    data = {
      title: `Test Concern ${userId}`,
      description: 'Load test concern',
      category: 'OTHER'
    };
    scenarioKey = 'posting';
  } else {
    // Admin portal
    url = `${BASE_URL}/api/admin/concerns?page=1&limit=50`;
    scenarioKey = 'admin';
  }

  const result = await makeRequest(url, method, data);
  
  results.total++;
  if (result.success) {
    results.success++;
    results.scenarios[scenarioKey].success++;
  } else {
    results.failed++;
    results.scenarios[scenarioKey].failed++;
    
    const errorKey = result.error || `HTTP ${result.statusCode}`;
    results.errors[errorKey] = (results.errors[errorKey] || 0) + 1;
  }
  
  results.responseTimes.push(result.responseTime);
  results.scenarios[scenarioKey].times.push(result.responseTime);
  
  return result;
}

async function runLoadTest() {
  console.log('🚀 Starting WORST CASE load test...\n');
  console.log(`👥 Simulating ${TOTAL_USERS} concurrent users`);
  console.log(`⏱️  Test duration: ${TEST_DURATION / 1000} seconds`);
  console.log(`🌐 Target: ${BASE_URL}\n`);
  
  console.log('📊 Scenario Distribution:');
  console.log(`   - View Concerns: ${Math.floor(TOTAL_USERS * SCENARIOS.viewConcerns)} users (${SCENARIOS.viewConcerns * 100}%)`);
  console.log(`   - Voting: ${Math.floor(TOTAL_USERS * SCENARIOS.voting)} users (${SCENARIOS.voting * 100}%)`);
  console.log(`   - View Details: ${Math.floor(TOTAL_USERS * SCENARIOS.viewingDetails)} users (${SCENARIOS.viewingDetails * 100}%)`);
  console.log(`   - Commenting: ${Math.floor(TOTAL_USERS * SCENARIOS.commenting)} users (${SCENARIOS.commenting * 100}%)`);
  console.log(`   - Posting: ${Math.floor(TOTAL_USERS * SCENARIOS.posting)} users (${SCENARIOS.posting * 100}%)`);
  console.log(`   - Admin Portal: ${Math.floor(TOTAL_USERS * SCENARIOS.admin)} users (${SCENARIOS.admin * 100}%)`);
  console.log('\n⏳ Starting test in 3 seconds...\n');
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const startTime = Date.now();
  const userPromises = [];
  
  // Launch all users concurrently
  for (let i = 0; i < TOTAL_USERS; i++) {
    userPromises.push(simulateUser(i, 'mixed'));
    
    // Progress indicator
    if ((i + 1) % 100 === 0) {
      process.stdout.write(`\r🔄 Launched ${i + 1}/${TOTAL_USERS} concurrent requests...`);
    }
  }
  
  console.log('\n\n⏳ Waiting for all requests to complete...\n');
  
  await Promise.all(userPromises);
  
  const totalTime = Date.now() - startTime;
  
  // Calculate statistics
  const sortedTimes = results.responseTimes.sort((a, b) => a - b);
  const avgTime = sortedTimes.reduce((a, b) => a + b, 0) / sortedTimes.length;
  const medianTime = sortedTimes[Math.floor(sortedTimes.length / 2)];
  const p95Time = sortedTimes[Math.floor(sortedTimes.length * 0.95)];
  const p99Time = sortedTimes[Math.floor(sortedTimes.length * 0.99)];
  const minTime = sortedTimes[0];
  const maxTime = sortedTimes[sortedTimes.length - 1];
  
  // Print results
  console.log('\n' + '='.repeat(80));
  console.log('📊 WORST CASE LOAD TEST RESULTS');
  console.log('='.repeat(80) + '\n');
  
  console.log('⏱️  Test Duration:');
  console.log(`   Total Time: ${(totalTime / 1000).toFixed(2)}s`);
  console.log(`   Requests/sec: ${(TOTAL_USERS / (totalTime / 1000)).toFixed(2)}\n`);
  
  console.log('✅ Success Rate:');
  const successRate = (results.success / results.total * 100).toFixed(2);
  console.log(`   Total Requests: ${results.total}`);
  console.log(`   Successful: ${results.success} (${successRate}%)`);
  console.log(`   Failed: ${results.failed} (${(100 - successRate).toFixed(2)}%)\n`);
  
  console.log('⚡ Response Times:');
  console.log(`   Average: ${avgTime.toFixed(0)}ms`);
  console.log(`   Median: ${medianTime.toFixed(0)}ms`);
  console.log(`   Min: ${minTime.toFixed(0)}ms`);
  console.log(`   Max: ${maxTime.toFixed(0)}ms`);
  console.log(`   95th Percentile: ${p95Time.toFixed(0)}ms`);
  console.log(`   99th Percentile: ${p99Time.toFixed(0)}ms\n`);
  
  console.log('📋 Scenario Breakdown:');
  for (const [scenario, data] of Object.entries(results.scenarios)) {
    if (data.success + data.failed === 0) continue;
    
    const scenarioSuccessRate = (data.success / (data.success + data.failed) * 100).toFixed(2);
    const scenarioAvgTime = data.times.length > 0
      ? (data.times.reduce((a, b) => a + b, 0) / data.times.length).toFixed(0)
      : 0;
    
    console.log(`   ${scenario}:`);
    console.log(`      Requests: ${data.success + data.failed}`);
    console.log(`      Success: ${data.success} (${scenarioSuccessRate}%)`);
    console.log(`      Avg Time: ${scenarioAvgTime}ms`);
  }
  
  if (Object.keys(results.errors).length > 0) {
    console.log('\n❌ Errors:');
    for (const [error, count] of Object.entries(results.errors)) {
      console.log(`   ${error}: ${count} occurrences`);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('🎯 VERDICT:');
  
  if (successRate >= 95) {
    console.log('   ✅ EXCELLENT - System handles worst case load perfectly!');
  } else if (successRate >= 90) {
    console.log('   ✅ GOOD - System stable under worst case load');
  } else if (successRate >= 80) {
    console.log('   ⚠️  ACCEPTABLE - Some issues under extreme load, monitor closely');
  } else if (successRate >= 70) {
    console.log('   ⚠️  CONCERNING - Performance degrades significantly under load');
  } else {
    console.log('   ❌ CRITICAL - System cannot handle this load, optimization required');
  }
  
  console.log('='.repeat(80) + '\n');
}

runLoadTest().catch(console.error);
