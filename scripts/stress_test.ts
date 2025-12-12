/**
 * Concurrency Test Script
 * 
 * Usage: npx ts-node scripts/stress_test.ts
 */

// import fetch from "node-fetch"; // You might need to install node-fetch if Node < 18, but Node 20 has global fetch. 
// Actually, let's just use global fetch if available or simple http.
// To be safe in TS without assumes, let's use the built-in 'http' or just assume global fetch (Node 18+)

// Since we are in Node 20 environment (based on Dockerfile), global fetch is available.
// However, for local execution without types, we might need @types/node.

const BASE_URL = "http://localhost:3000";

async function runStressTest() {
    console.log("Starting Concurrency Stress Test...");

    // 1. Create a Show
    const createShowRes = await fetch(`${BASE_URL}/admin/shows`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Stress Test Show",
            startTime: new Date().toISOString(),
            totalSeats: 5
        })
    });

    if (!createShowRes.ok) {
        console.error("Failed to create show", await createShowRes.text());
        return;
    }

    const showData: any = await createShowRes.json();
    const showId = showData.data.show.id;
    const targetSeatId = showData.data.show.seats[0].id; // Target 1st seat

    console.log(`Created Show ${showId}. Targetting Seat ID: ${targetSeatId}`);

    // 2. Launch Concurrent Booking Requests
    const NUM_REQUESTS = 10;
    const requests = [];

    for (let i = 0; i < NUM_REQUESTS; i++) {
        const userId = `user_${i}`;
        requests.push(
            fetch(`${BASE_URL}/shows/${showId}/book`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    seats: [targetSeatId] // All trying to book the same seat
                })
            }).then(async (res: Response) => ({
                status: res.status,
                body: await res.json(),
                userId
            }))
        );
    }

    console.log(`Sending ${NUM_REQUESTS} booking requests simultaneously...`);
    const results = await Promise.all(requests);

    // 3. Analyze Results
    const successes = results.filter((r: any) => r.status === 201);
    const failures = results.filter((r: any) => r.status !== 201);
    const conflicts = results.filter((r: any) => r.status === 409); // Conflict / Already reserved

    console.log("\n--- Results ---");
    console.log(`Total Requests: ${NUM_REQUESTS}`);
    console.log(`Successes: ${successes.length} (Should be 1)`);
    console.log(`Failures: ${failures.length}`);
    console.log(`Conflicts (409): ${conflicts.length}`);

    if (successes.length === 1 && (conflicts.length + (failures.length - conflicts.length)) === NUM_REQUESTS - 1) {
        console.log("\n✅ PASSED: Concurrency protection is working. Only one booking succeeded.");
    } else {
        console.log("\n❌ FAILED: Checking booking statuses...");
        if (successes.length > 1) console.log("CRITICAL: Multiple bookings succeeded for the same seat!");
        if (successes.length === 0) console.log("WARNING: Zero bookings succeeded?");
    }
}

runStressTest().catch(console.error);
