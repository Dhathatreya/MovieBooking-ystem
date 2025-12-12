import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting database cleanup...');

    try {
        // Delete in order to respect foreign key constraints (though cascade is on for some)
        // Booking depends on Show and User
        // Seat depends on Show

        console.log('Deleting Bookings...');
        await prisma.booking.deleteMany({});

        console.log('Deleting Seats...');
        await prisma.seat.deleteMany({});

        console.log('Deleting Shows...');
        await prisma.show.deleteMany({});

        console.log('Deleting Users...');
        await prisma.user.deleteMany({});

        console.log('Database cleanup completed successfully.');
    } catch (error) {
        console.error('Error clearing database:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
