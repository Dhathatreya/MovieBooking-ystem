import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';

async function main() {
    try {
        console.log("Starting backend delete test...");

        // 1. Get Admin Token
        console.log("Logging in as admin...");
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'debug_admin@example.com',
                password: 'password123'
            })
        });

        if (!loginRes.ok) {
            const text = await loginRes.text();
            throw new Error(`Login failed: ${loginRes.status} ${text}`);
        }

        const loginData = await loginRes.json() as any;
        const token = loginData.token;
        console.log("Got token:", token ? "YES" : "NO");

        // 2. Create a test show via Prisma (faster than API)
        console.log("Creating test show...");
        const show = await prisma.show.create({
            data: {
                name: "Delete Test Show",
                startTime: new Date(),
                totalSeats: 10,
                seats: {
                    create: []
                }
            }
        });
        console.log(`Created show with ID: ${show.id}`);

        // 3. Try DELETE via API

        // 3a. First try GET to verify router is mounted
        console.log("Attempting GET request to /admin/shows...");
        const getRes = await fetch(`${BASE_URL}/admin/shows`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("GET response status:", getRes.status);
        if (!getRes.ok) {
            console.error("GET failed:", await getRes.text());
        }

        console.log("Attempting GET request to /admin/ping...");
        const pingRes = await fetch(`${BASE_URL}/admin/ping`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("PING response status:", pingRes.status);
        if (pingRes.ok) {
            console.log("PING response body:", await pingRes.text());
        } else {
            console.error("PING failed:", await pingRes.text());
        }

        console.log(`Attempting DELETE request to /admin/shows/${show.id}...`);
        const deleteRes = await fetch(`${BASE_URL}/admin/shows/${show.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log("Delete response status:", deleteRes.status);

        if (!deleteRes.ok) {
            const text = await deleteRes.text();
            console.error("Delete failed with body:", text);
        }

        // 4. Verify deletion
        const check = await prisma.show.findUnique({ where: { id: show.id } });
        if (!check) {
            console.log("SUCCESS: Show was successfully deleted from DB.");
        } else {
            console.error("FAILURE: Show still exists in DB!");
        }

    } catch (error: any) {
        console.error("Test failed:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
