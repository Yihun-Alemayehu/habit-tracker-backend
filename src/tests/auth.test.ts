import request from 'supertest';
import app from '../server.ts';
import { createTestHabit, cleanupDatabase, createTestUser } from './setup/db.helpers.ts';
import env from '../../env.ts';

describe('Authentication Endpoints', () => {
    afterEach(async () => {
        await cleanupDatabase();
    });
    describe('POST /api/auth/sign-up', () => {
        it('should register a new user with a valid data', async () => {
            const userData = {
                email: 'test@example.com',
                username: 'testuser',
                password: 'qwerty90',
            }
            const response = await request(app).post('/api/auth/sign-up').send(userData);
            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('token');
            expect(response.body.user).not.toHaveProperty('password');
        })
    });

    describe('POST /api/auth/sign-in', () => {
        it('should login a user with a valid credentials', async () => {
            const { user, rawPassword } = await createTestUser({
                email: 'test@example.com',
                username: 'testuser',
                password: 'qwerty90',
            });
            const credentials = {
                email: user.email,
                password: rawPassword,
            }
            const response = (await request(app).post('/api/auth/sign-in').send(credentials));
            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('token');
            expect(response.body).toHaveProperty('user');
            expect(response.body.user).not.toHaveProperty('password');
        })
    })
})