// EXTREME Load Testing - 600 users, 500 votes on one concern
// Simulates absolute worst case scenario

const BASE_URL = 'http://localhost:3000';

// Colors for better readability
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(color, ...args) {
  console.log(color, ...args, colors.reset);
}

// Test concurrent API calls with detailed metrics
async function stressTest(name, url, concurrent, options = {}) {
  log(colors.cyan, `\n${'='.repeat(70)}`);
  log(colors.magenta, `🔥 ${name}`);
  log(colors.cyan, `   Concurrent requests: ${concurrent}`);
  log(colors.cyan, `${'='.repeat(70)}`);
  
  const times = [];
  const errors = { timeout: 0, server: 0, network: 0, other: 0 };
  const statusCodes = {};
  
  const startTime = Date.now();
  const promises = [];
  
  // Create batches to avoid overwhelming the system
  const batchSize = 50;
  const batches = Math.ceil(concurrent / batchSize);
  
  for (let batch = 0; batch < batches; batch++) {
    const batchStart = batch * batchSize;
    const batchEnd = Math.min(batchStart + batchSize, concurrent);
    
    for (let i = batchStart; i < batchEnd; i++) {
      const promise = (async () => {
        const reqStart = Date.now();
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout
          
          const res = await fetch(url, {
            method: options.method || 'GET',
            headers: options.headers || {},
            body: options.body ? JSON.stringify(options.body) : undefined,
            signal: controller.signal
          });
          
          clearTimeout(timeout);
          
          const time = Date.now() - reqStart;
          times.push(time);
          
          statusCodes[res.status] = (statusCodes[res.status] || 0) + 1;
          
          const data = await res.json();
          return { 
            success: res.ok, 
            time, 
            status: res.status,
            data 
          };
        } catch (err) {
          const time = Date.now() - reqStart;
          times.push(time);
          
          if (err.name === 'AbortError') {
            errors.timeout++;
          } else if (err.message.includes('fetch')) {
            errors.network++;
          } else {
            errors.other++;
          }
          
          return { 
            success: false, 
            time, 
            error: err.message 
          };
        }
      })();
      promises.push(promise);
    }
    
    // Small delay between batches
    if (batch < batches - 1) {
      await new Promise(r => setTimeout(r, 100));
    }
  }
  
  log(colors.yellow, '   ⏳ Sending requests...');
  const results = await Promise.all(promises);
  const totalTime = Date.now() - startTime;
  
  // Calculate metrics
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgTime = times.length ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2) : 0;
  const maxTime = times.length ? Math.max(...times) : 0;
  const minTime = times.length ? Math.min(...times) : 0;
  const median = times.length ? times.sort((a,b) => a-b)[Math.floor(times.length/2)] : 0;
  const p95 = times.length ? times.sort((a,b) => a-b)[Math.floor(times.length*0.95)] : 0;
  const p99 = times.length ? times.sort((a,b) => a-b)[Math.floor(times.length*0.99)] : 0;
  const throughput = (successful / (totalTime / 1000)).toFixed(2);
  
  // Display results
  log(colors.cyan, `\n   📊 RESULTS:`);
  log(successful === concurrent ? colors.green : colors.red, 
    `   ✓ Successful: ${successful}/${concurrent} (${((successful/concurrent)*100).toFixed(1)}%)`);
  
  if (failed > 0) {
    log(colors.red, `   ✗ Failed: ${failed}/${concurrent} (${((failed/concurrent)*100).toFixed(1)}%)`);
  }
  
  log(colors.cyan, `\n   ⏱️  TIMING:`);
  log(colors.yellow, `   • Average: ${avgTime}ms`);
  log(colors.yellow, `   • Median: ${median}ms`);
  log(colors.yellow, `   • Min/Max: ${minTime}ms / ${maxTime}ms`);
  log(colors.yellow, `   • P95: ${p95}ms`);
  log(colors.yellow, `   • P99: ${p99}ms`);
  log(colors.cyan, `   • Total time: ${(totalTime/1000).toFixed(2)}s`);
  log(colors.cyan, `   • Throughput: ${throughput} req/s`);
  
  // Status codes
  if (Object.keys(statusCodes).length > 0) {
    log(colors.cyan, `\n   📈 STATUS CODES:`);
    Object.entries(statusCodes).forEach(([code, count]) => {
      const color = code.startsWith('2') ? colors.green : 
                   code.startsWith('4') ? colors.yellow : colors.red;
      log(color, `   • ${code}: ${count}`);
    });
  }
  
  // Errors
  if (failed > 0) {
    log(colors.cyan, `\n   ❌ ERROR BREAKDOWN:`);
    if (errors.timeout > 0) log(colors.red, `   • Timeouts: ${errors.timeout}`);
    if (errors.server > 0) log(colors.red, `   • Server errors: ${errors.server}`);
    if (errors.network > 0) log(colors.red, `   • Network errors: ${errors.network}`);
    if (errors.other > 0) log(colors.red, `   • Other: ${errors.other}`);
  }
  
  // Performance rating
  log(colors.cyan, `\n   🎯 PERFORMANCE RATING:`);
  if (failed === 0 && avgTime < 1000) {
    log(colors.green, `   ★★★★★ EXCELLENT - No failures, fast response`);
  } else if (failed === 0 && avgTime < 2000) {
    log(colors.green, `   ★★★★☆ GOOD - No failures, acceptable speed`);
  } else if (failed < concurrent * 0.05 && avgTime < 3000) {
    log(colors.yellow, `   ★★★☆☆ FAIR - Few failures, needs optimization`);
  } else if (failed < concurrent * 0.1) {
    log(colors.yellow, `   ★★☆☆☆ POOR - Multiple failures, serious issues`);
  } else {
    log(colors.red, `   ★☆☆☆☆ CRITICAL - System struggling, needs fixes`);
  }
  
  return { 
    successful, 
    failed, 
    avgTime: parseFloat(avgTime), 
    maxTime, 
    p95,
    throughput: parseFloat(throughput),
    statusCodes 
  };
}

async function runExtremeTests() {
  log(colors.magenta, '\n🚨 EXTREME LOAD TESTING - WORST CASE SCENARIO 🚨');
  log(colors.cyan, '='.repeat(70));
  log(colors.yellow, 'Simulating:');
  log(colors.yellow, '  • 600 concurrent users');
  log(colors.yellow, '  • 500 votes on single concern');
  log(colors.yellow, '  • Multiple simultaneous operations');
  log(colors.cyan, '='.repeat(70));
  
  const results = {};
  
  // Test 1: 600 users loading concerns list
  results.massiveConcurrent = await stressTest(
    'TEST 1: 600 Concurrent Users Loading Concerns',
    `${BASE_URL}/api/concerns`,
    600
  );
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 2: 500 votes on single concern (simulate voting storm)
  log(colors.yellow, '\n⚠️  Simulating voting storm (500 votes, no auth)...');
  results.votingStorm = await stressTest(
    'TEST 2: 500 Votes on Single Concern (Voting Storm)',
    `${BASE_URL}/api/votes`,
    500,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { concernId: 'test-concern-123' }
    }
  );
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 3: Mixed load - everything at once
  log(colors.yellow, '\n⚠️  Simulating mixed heavy load...');
  const mixedPromises = [
    stressTest('TEST 3a: 200 users viewing concerns', `${BASE_URL}/api/concerns`, 200),
    stressTest('TEST 3b: 200 users viewing progress', `${BASE_URL}/api/progress`, 200),
    stressTest('TEST 3c: 100 users voting', `${BASE_URL}/api/votes`, 100, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { concernId: 'mixed-test-concern' }
    })
  ];
  
  const mixedResults = await Promise.all(mixedPromises);
  results.mixed = {
    concerns: mixedResults[0],
    progress: mixedResults[1],
    voting: mixedResults[2]
  };
  
  // Final Summary
  log(colors.magenta, '\n' + '='.repeat(70));
  log(colors.magenta, '📊 EXTREME LOAD TEST SUMMARY');
  log(colors.magenta, '='.repeat(70));
  
  log(colors.cyan, '\n🎯 TEST 1 - 600 Concurrent Users:');
  log(colors.yellow, `   Success rate: ${((results.massiveConcurrent.successful/600)*100).toFixed(1)}%`);
  log(colors.yellow, `   Average time: ${results.massiveConcurrent.avgTime}ms`);
  log(colors.yellow, `   P95 time: ${results.massiveConcurrent.p95}ms`);
  log(colors.yellow, `   Throughput: ${results.massiveConcurrent.throughput} req/s`);
  
  log(colors.cyan, '\n🎯 TEST 2 - 500 Vote Storm:');
  log(colors.yellow, `   Success rate: ${((results.votingStorm.successful/500)*100).toFixed(1)}%`);
  log(colors.yellow, `   Average time: ${results.votingStorm.avgTime}ms`);
  log(colors.yellow, `   P95 time: ${results.votingStorm.p95}ms`);
  
  log(colors.cyan, '\n🎯 TEST 3 - Mixed Load (500 total):');
  log(colors.yellow, `   Concerns: ${results.mixed.concerns.successful}/200 success`);
  log(colors.yellow, `   Progress: ${results.mixed.progress.successful}/200 success`);
  log(colors.yellow, `   Voting: ${results.mixed.voting.successful}/100 success`);
  
  // Overall verdict
  const totalRequests = 600 + 500 + 500;
  const totalSuccess = results.massiveConcurrent.successful + 
                      results.votingStorm.successful +
                      results.mixed.concerns.successful +
                      results.mixed.progress.successful +
                      results.mixed.voting.successful;
  const successRate = (totalSuccess / totalRequests * 100).toFixed(1);
  
  log(colors.magenta, '\n' + '='.repeat(70));
  log(colors.cyan, `📈 OVERALL: ${totalSuccess}/${totalRequests} requests successful (${successRate}%)`);
  
  if (successRate > 95) {
    log(colors.green, '✅ VERDICT: System handles extreme load excellently!');
  } else if (successRate > 85) {
    log(colors.yellow, '⚠️  VERDICT: System functional but needs optimization');
  } else if (successRate > 70) {
    log(colors.red, '❌ VERDICT: System struggling under extreme load');
  } else {
    log(colors.red, '🚨 VERDICT: CRITICAL - System cannot handle this load');
  }
  
  log(colors.magenta, '='.repeat(70) + '\n');
}

// Run tests
runExtremeTests().catch(err => {
  log(colors.red, '💥 Fatal error:', err);
  process.exit(1);
});
