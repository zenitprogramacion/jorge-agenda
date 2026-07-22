import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { pool } from '../src/config/db';
import { listCategories } from '../src/models/category.model';

const app = createApp();

describe('API de eventos', () => {
  let categoryId: number;
  let createdId: number | null = null;

  beforeAll(async () => {
    const categories = await listCategories();
    expect(categories.length).toBeGreaterThan(0);
    categoryId = categories[0].id;
  });

  afterAll(async () => {
    if (createdId) {
      await pool.query('DELETE FROM events WHERE id = ?', [createdId]);
    }
    await pool.end();
  });

  it('lista categorías', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((c: { slug: string }) => c.slug === 'work')).toBe(true);
  });

  it('rechaza crear evento con fin anterior al inicio', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({
        title: 'Inválido',
        startAt: '2026-07-21T15:00:00',
        endAt: '2026-07-21T14:00:00',
        categoryId,
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('crea, lista por rango, actualiza y elimina un evento', async () => {
    const createRes = await request(app)
      .post('/api/events')
      .send({
        title: 'Reunión de prueba',
        description: 'Test integración',
        startAt: '2026-07-21T09:00:00',
        endAt: '2026-07-21T10:00:00',
        allDay: false,
        location: 'Sala 1',
        categoryId,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.title).toBe('Reunión de prueba');
    expect(createRes.body.startAt).toBe('2026-07-21T09:00:00');
    createdId = createRes.body.id;

    const listRes = await request(app).get(
      '/api/events?from=2026-07-01T00:00:00&to=2026-07-31T23:59:59',
    );
    expect(listRes.status).toBe(200);
    expect(listRes.body.some((e: { id: number }) => e.id === createdId)).toBe(true);

    const getRes = await request(app).get(`/api/events/${createdId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Reunión de prueba');

    const updateRes = await request(app)
      .put(`/api/events/${createdId}`)
      .send({
        title: 'Reunión actualizada',
        startAt: '2026-07-21T11:00:00',
        endAt: '2026-07-21T12:00:00',
        categoryId,
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.title).toBe('Reunión actualizada');
    expect(updateRes.body.startAt).toBe('2026-07-21T11:00:00');

    const deleteRes = await request(app).delete(`/api/events/${createdId}`);
    expect(deleteRes.status).toBe(204);

    const missing = await request(app).get(`/api/events/${createdId}`);
    expect(missing.status).toBe(404);
    createdId = null;
  });

  it('devuelve 404 para evento inexistente', async () => {
    const res = await request(app).get('/api/events/999999');
    expect(res.status).toBe(404);
  });

  it('exige from y to en el listado', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(400);
  });
});
