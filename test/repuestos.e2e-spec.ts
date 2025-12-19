import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import { Role } from '../src/auth/enums/role.enum';

describe('Repuestos CRUD (e2e)', () => {
    let app: INestApplication;
    let connection: Connection;
    let adminToken: string;
    let createdItemId: string;

    const adminUser = {
        name: 'Admin CRUD',
        email: `admin-crud-${Date.now()}@example.com`,
        password: 'password123',
        roles: [Role.ADMIN],
    };

    const sampleRepuesto = {
        nombre: 'Disco de Freno',
        marca: 'Brembo',
        modelo: 'Civic',
        anio: 2022,
        precio: 85.5,
        foto: 'disco-freno.jpg',
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        connection = app.get(getConnectionToken());

        // Setup Admin Token
        await request(app.getHttpServer()).post('/users/register').send(adminUser);
        const loginRes = await request(app.getHttpServer())
            .post('/users/login')
            .send({ email: adminUser.email, password: adminUser.password });
        adminToken = loginRes.body.access_token;
    });

    afterAll(async () => {
        await connection.collection('users').deleteMany({ email: adminUser.email });
        if (createdItemId) {
            await connection.collection('repuestos').deleteOne({ _id: createdItemId });
        }
        await app.close();
    });

    it('/repuestos (POST) - Create (Admin)', async () => {
        const res = await request(app.getHttpServer())
            .post('/repuestos')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(sampleRepuesto)
            .expect(201);

        expect(res.body.nombre).toBe(sampleRepuesto.nombre);
        createdItemId = res.body._id;
    });

    it('/repuestos (GET) - Find All', async () => {
        const res = await request(app.getHttpServer())
            .get('/repuestos')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('/repuestos/:id (GET) - Find One', async () => {
        const res = await request(app.getHttpServer())
            .get(`/repuestos/${createdItemId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        expect(res.body.nombre).toBe(sampleRepuesto.nombre);
    });

    it('/repuestos/:id (PUT) - Update (Admin)', async () => {
        const updateData = { precio: 95.0 };
        const res = await request(app.getHttpServer())
            .put(`/repuestos/${createdItemId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(updateData)
            .expect(200);

        expect(res.body.precio).toBe(updateData.precio);
    });

    it('/repuestos/:id (DELETE) - Remove (Admin)', async () => {
        await request(app.getHttpServer())
            .delete(`/repuestos/${createdItemId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        // Verify it's gone
        await request(app.getHttpServer())
            .get(`/repuestos/${createdItemId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(404);
    });
});
