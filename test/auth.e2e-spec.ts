import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import { Role } from '../src/auth/enums/role.enum';

describe('Authentication & Authorization (e2e)', () => {
    let app: INestApplication;
    let connection: Connection;

    const testUser = {
        name: 'Test User',
        email: `test-${Date.now()}@example.com`,
        password: 'password123',
        roles: [Role.USER],
    };

    const adminUser = {
        name: 'Admin User',
        email: `admin-${Date.now()}@example.com`,
        password: 'password123',
        roles: [Role.ADMIN],
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        connection = app.get(getConnectionToken());
    });

    afterAll(async () => {
        // Optional: Clean up test users
        await connection.collection('users').deleteMany({
            email: { $regex: /^test-|^admin-/ },
        });
        await app.close();
    });

    describe('Auth Flow', () => {
        it('/users/register (POST) - Success', () => {
            return request(app.getHttpServer())
                .post('/users/register')
                .send(testUser)
                .expect(201)
                .then((res) => {
                    expect(res.body.email).toEqual(testUser.email);
                    expect(res.body.password).toBeUndefined();
                });
        });

        it('/users/register (POST) - Conflict (Duplicate Email)', () => {
            return request(app.getHttpServer())
                .post('/users/register')
                .send(testUser)
                .expect(409);
        });

        it('/users/login (POST) - Success', async () => {
            const response = await request(app.getHttpServer())
                .post('/users/login')
                .send({
                    email: testUser.email,
                    password: testUser.password,
                })
                .expect(201);

            expect(response.body.access_token).toBeDefined();
            expect(response.body.user.email).toEqual(testUser.email);
            expect(response.body.user.roles).toContain(Role.USER);
            return response;
        });

        it('/users/login (POST) - Invalid Credentials', () => {
            return request(app.getHttpServer())
                .post('/users/login')
                .send({
                    email: testUser.email,
                    password: 'wrongpassword',
                })
                .expect(401);
        });
    });

    describe('Authorization & Guards', () => {
        let userToken: string;
        let adminToken: string;

        beforeAll(async () => {
            // Register and Login Admin
            await request(app.getHttpServer()).post('/users/register').send(adminUser);
            const loginRes = await request(app.getHttpServer())
                .post('/users/login')
                .send({ email: adminUser.email, password: adminUser.password });
            adminToken = loginRes.body.access_token;

            // Login User
            const userLoginRes = await request(app.getHttpServer())
                .post('/users/login')
                .send({ email: testUser.email, password: testUser.password });
            userToken = userLoginRes.body.access_token;
        });

        it('Should allow access to public routes without token', () => {
            return request(app.getHttpServer()).get('/').expect(200);
        });

        it('Should deny access to protected routes without token', () => {
            return request(app.getHttpServer()).get('/repuestos').expect(401);
        });

        it('Should allow access to protected routes with valid token', () => {
            return request(app.getHttpServer())
                .get('/repuestos')
                .set('Authorization', `Bearer ${userToken}`)
                .expect(200);
        });

        it('Should allow admin access to admin-protected routes', async () => {
            const res = await request(app.getHttpServer())
                .put('/repuestos/6578a1b2c3d4e5f67890abcd') // Fake valid MongoDB ID
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ nombre: 'Test Update' });

            expect(res.status).not.toBe(403);
        });

        it('Should deny normal user access to admin-protected routes', () => {
            return request(app.getHttpServer())
                .put('/repuestos/6578a1b2c3d4e5f67890abcd')
                .set('Authorization', `Bearer ${userToken}`)
                .send({ nombre: 'Test Update' })
                .expect(403);
        });
    });
});
