import request from 'supertest';
import app from '../app';
import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';

describe('DELETE /admin/shows/:id', () => {
    let token: string;
    let showId: number;
    let userId: number;

    beforeAll(async () => {
        // Create Admin User
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const user = await prisma.user.upsert({
            where: { email: 'admin_test_delete@example.com' },
            create: {
                name: 'Admin Test',
                email: 'admin_test_delete@example.com',
                password: hashedPassword,
                role: 'ADMIN',
            },
            update: {
                password: hashedPassword,
                role: 'ADMIN',
            },
        });
        userId = user.id;

        // Login
        const res = await request(app)
            .post('/auth/login')
            .send({
                email: 'admin_test_delete@example.com',
                password: 'admin123',
            });

        token = res.body.token;
        if (!token) {
            console.error('Login response:', res.body);
            throw new Error('Login failed, no token returned');
        }

        // Create Show
        const show = await prisma.show.create({
            data: {
                name: 'Show To Delete',
                startTime: new Date(),
                totalSeats: 20,
                seats: {
                    create: [{ row: 'A', number: 1, status: 'AVAILABLE' }]
                }
            }
        });
        showId = show.id;
    });

    afterAll(async () => {
        // Cleanup
        try {
            await prisma.show.delete({ where: { id: showId } }).catch(() => { }); // ignore if already deleted
            await prisma.user.delete({ where: { id: userId } }).catch(() => { });
        } catch (e) {
            console.error(e);
        }
        await prisma.$disconnect();
    });

    it('should delete the show and return 204', async () => {
        const res = await request(app)
            .delete(`/admin/shows/${showId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204);

        // Verify in DB
        const show = await prisma.show.findUnique({ where: { id: showId } });
        expect(show).toBeNull();
    });

    it('should delete a show and cascade delete its bookings', async () => {
        // Create a new show for this test
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        const show = await prisma.show.create({
            data: {
                name: 'Cascade Delete Test Show',
                startTime: tomorrow,
                totalSeats: 10,
                seats: {
                    create: [{ row: 'A', number: 1, status: 'AVAILABLE' }]
                }
            }
        });

        // Create a booking for this show
        await prisma.booking.create({
            data: {
                showId: show.id,
                userId: userId,
                seats: [{ row: 'A', number: 1 }],
                status: 'CONFIRMED'
            }
        });

        const res = await request(app)
            .delete(`/admin/shows/${show.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(204);

        // Verify Show is gone
        const deletedShow = await prisma.show.findUnique({ where: { id: show.id } });
        expect(deletedShow).toBeNull();

        // Verify Booking is gone (Cascade)
        const booking = await prisma.booking.findFirst({ where: { showId: show.id } });
        expect(booking).toBeNull();
    });
});
