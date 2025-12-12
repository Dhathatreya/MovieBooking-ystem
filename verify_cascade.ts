import prisma from './src/config/prisma';

async function verifyCascade() {
    console.log("Starting verification...");

    try {
        // 1. Create a User (if not exists, just for relation)
        const user = await prisma.user.upsert({
            where: { email: 'test_deleter@example.com' },
            update: {},
            create: {
                email: 'test_deleter@example.com',
                password: 'hashedpassword',
                name: 'Test Deleter',
                role: 'USER'
            }
        });
        console.log("User ready:", user.id);

        // 2. Create a Show
        const show = await prisma.show.create({
            data: {
                name: "The DELETE Show",
                startTime: new Date(),
                totalSeats: 10,
                seats: {
                    create: [{ row: 'A', number: 1 }]
                }
            }
        });
        console.log("Show created:", show.id);

        // 3. Create a Booking
        const booking = await prisma.booking.create({
            data: {
                showId: show.id,
                userId: user.id,
                seats: JSON.stringify([{ row: 'A', number: 1 }]),
                status: 'CONFIRMED'
            }
        });
        console.log("Booking created:", booking.id);

        // Verify booking exists
        let bookingCheck = await prisma.booking.findUnique({ where: { id: booking.id } });
        if (!bookingCheck) throw new Error("Booking creation failed check");
        console.log("Booking verified to exist.");

        // 4. Delete the Show (should trigger cascade)
        console.log("Deleting show...");
        await prisma.show.delete({
            where: { id: show.id }
        });
        console.log("Show deleted.");

        // 5. Verify Booking is gone
        bookingCheck = await prisma.booking.findUnique({ where: { id: booking.id } });
        if (bookingCheck) {
            console.error("FAILURE: Booking still exists after show deletion!");
        } else {
            console.log("SUCCESS: Booking was cascadingly deleted!");
        }

    } catch (e) {
        console.error("Verification Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

verifyCascade();
