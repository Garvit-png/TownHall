const https = require('https');

const BASE_URL = 'https://townhall-ruddy.vercel.app';
const TOTAL_USERS = 600; // Target: 500-600 students

const results = {
  total: 0,
  success: 0,
  failed: 0,
  errors: {},
  responseTimes: [],
  scenarios: {
    viewConcerns: { success: 0, failed: 0, times: [] },
    viewingDetails: { success: 0, failed: 0, times: [] },
    commenting: { success: 0, failed: 0, times: [] },
  }
};

function makeRequest(url) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const urlObj = new URL(url);
    
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'User-Agent': 'TownHall-Realistic-Test',
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        const responseTime = Date.now() - startTime;
        resolve({
          success: res.statusCode >= 200 && res.statusCode < 400,
          statusCode: res.statusCode,
          responseTime
        });
      });
    });

    req.on('error', (error) => {
      resolve({
        success: false,
        statusCode: 0,
        responseTime: Date.now() - startTime,
        error: error.message
      });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      resolve({
        success: false,
        statusCode: 0,
        responseTime: 10000,
        error: 'Timeout'
      });
    });
    
    req.end();
  });
}

async function simulateUser(userId) {
  let url, scenarioKey;
  const rand = Math.random();
  
  if (rand < 0.70) {
    // 70% view concerns list
    const page = Math.floor(Math.random() * 11) + 1;
    url = `${BASE_URL}/api/concerns?page=${page}&limit=5&sort=votes&filter=all&category=all`;
    scenarioKey = 'viewConcerns';
  } else if (rand < 0.95) {
    // 25% view concern details
    const concernNum = Math.floor(Math.random() * 55) + 1;
    url = `${BASE_URL}/api/concerns/seed-concern-${concernNum}`;
    scenarioKey = 'viewingDetails';
  } else {
    // 5% fetch comments
    const concernNum = Math.floor(Math.random() * 55) + 1;
    url = `${BASE_URL}/api/comments?concernId=seed-concern-${concernNum}`;
    scenarioKey = 'commenting';
  }

  const result = await makeRequest(url);
  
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
  console.log('🚀 Starting REALISTIC load test (600 users)...\n');
  console.log(`👥 Simulating ${TOTAL_USERS} concurrent users`);
  console.log(`🌐 Target: ${BASE_URL}\n`);
  
  console.log('📊 Scenario Distribution:');
  console.log(`   - View Concerns: 70% (~420 users)`);
  console.log(`   - View Details: 25% (~150 users)`);
  console.log(`   - Fetch Comments: 5% (~30 users)`);
  console.log('\n⏳ Starting test in 3 seconds...\n');
  
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const startTime = Date.now();
  const userPromises = [];
  
  for (let i = 0; i < TOTAL_USERS; i++) {
    userPromises.push(simulateUser(i));
    
    if ((i + 1) % 50 === 0) {
      process.stdout.write(`\r🔄 Launched ${i + 1}/${TOTAL_USERS} requests...`);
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
  console.log('📊 REALISTIC LOAD TEST RESULTS (600 USERS)');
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
  console.log('🎯 VERDICT FOR 500-600 STUDENT TARGET:');
  
  if (successRate >= 98) {
    console.log('   ✅ EXCELLENT - Ready for production!');
  } else if (successRate >= 95) {
    console.log('   ✅ GOOD - System ready, minor monitoring recommended');
  } else if (successRate >= 90) {
    console.log('   ⚠️  ACCEPTABLE - Works but needs monitoring');
  } else {
    console.log('   ❌ NOT READY - Optimization required before launch');
  }
  
  console.log('='.repeat(80) + '\n');
}

runLoadTest().catch(console.error);
