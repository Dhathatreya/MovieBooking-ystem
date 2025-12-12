const BASE_URL = 'http://localhost:3001';

async function verifyAuthDebug() {
    console.log('Starting Auth Verification on Debug Server (3001)...');

    // 1. Check Public Endpoint (/)
    try {
        console.log('1. Testing GET / (Should be 200, not 401)');
        const resRoot = await fetch(`${BASE_URL}/`);
        if (resRoot.status === 200) {
            console.log(`PASS: GET / returned ${resRoot.status}`);
        } else {
            console.error(`FAIL: GET / returned ${resRoot.status}`);
        }
    } catch (error: any) {
        console.error(`FAIL: GET / error: ${error.message}`);
    }

    // 2. Check Public Endpoint (/health)
    try {
        console.log('2. Testing GET /health (Should be 200)');
        const resHealth = await fetch(`${BASE_URL}/health`);
        if (resHealth.status === 200) {
            console.log(`PASS: GET /health returned ${resHealth.status}`);
        } else {
            console.error(`FAIL: GET /health returned ${resHealth.status}`);
        }
    } catch (error: any) {
        console.error(`FAIL: GET /health error: ${error.message}`);
    }

    // 3. Check Public Endpoint (/shows)
    try {
        console.log('3. Testing GET /shows (Should be 200, Public)');
        const resShows = await fetch(`${BASE_URL}/shows`);
        if (resShows.status === 200) {
            console.log(`PASS: GET /shows returned ${resShows.status}`);
        } else {
            console.error(`FAIL: GET /shows returned ${resShows.status}`);
        }
    } catch (error: any) {
        console.error(`FAIL: GET /shows error: ${error.message}`);
    }

    process.exit(0);
}

// Wait for server to start roughly (run in parallel with server start or just after)
setTimeout(verifyAuthDebug, 2000);
