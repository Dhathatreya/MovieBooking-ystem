import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // Strings for dates to avoid timezone confusion in seed if preferred, or just use Date objects
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const show = await prisma.show.create({
        data: {
            name: "The Lion King",
            startTime: tomorrow,
            totalSeats: 10,
            seats: {
                create: Array.from({ length: 10 }, (_, i) => ({
                    row: "A",
                    number: i + 1,
                    status: "AVAILABLE",
                    version: 0
                }))
            }
        }
    });

    console.log({ show });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
