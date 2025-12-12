const BASE_URL = 'http://localhost:3000';

async function verifyAuth() {
    console.log('Starting Auth Verification (using fetch)...');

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

    // 4. Check Protected Endpoint without Token
    try {
        console.log('4. Testing GET /admin/shows without token (Should be 401)');
        const resAdmin = await fetch(`${BASE_URL}/admin/shows`);
        if (resAdmin.status === 401) {
            console.log('PASS: GET /admin/shows returned 401 as expected');
        } else {
            console.error(`FAIL: GET /admin/shows returned ${resAdmin.status} (expected 401)`);
        }
    } catch (error: any) {
        console.error(`FAIL: GET /admin/shows error: ${error.message}`);
    }

    // 5. Check Non-Existent Public Endpoint (Should be 404, NOT 401)
    try {
        console.log('5. Testing GET /random-route (Should be 404, not 401)');
        const resRandom = await fetch(`${BASE_URL}/random-route`);
        if (resRandom.status === 404) {
            console.log('PASS: GET /random-route returned 404');
        } else {
            console.error(`FAIL: GET /random-route returned ${resRandom.status} (expected 404)`);
        }
    } catch (error: any) {
        console.error(`FAIL: GET /random-route error: ${error.message}`);
    }
}

verifyAuth();
