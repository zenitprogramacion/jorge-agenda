import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { pool } from '../src/config/db';
import { CATEGORY_COLOR_PALETTE } from '../src/config/category-palette';

const app = createApp();

describe('API de categorías', () => {
  const createdCategoryIds: number[] = [];
  const createdEventIds: number[] = [];

  afterAll(async () => {
    for (const id of createdEventIds) {
      await pool.query('DELETE FROM events WHERE id = ?', [id]);
    }
    for (const id of createdCategoryIds) {
      await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    }
    await pool.end();
  });

  it('crea, actualiza y lista una categoría con color de paleta', async () => {
    const createRes = await request(app)
      .post('/api/categories')
      .send({ name: `Test Cat ${Date.now()}`, color: CATEGORY_COLOR_PALETTE[4] });

    expect(createRes.status).toBe(201);
    expect(createRes.body.color).toBe(CATEGORY_COLOR_PALETTE[4]);
    createdCategoryIds.push(createRes.body.id);

    const updateRes = await request(app)
      .put(`/api/categories/${createRes.body.id}`)
      .send({ name: createRes.body.name, color: CATEGORY_COLOR_PALETTE[5] });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.color).toBe(CATEGORY_COLOR_PALETTE[5]);

    const listRes = await request(app).get('/api/categories');
    expect(listRes.status).toBe(200);
    expect(listRes.body.some((c: { id: number }) => c.id === createRes.body.id)).toBe(
      true,
    );
  });

  it('rechaza color fuera de la paleta', async () => {
    const res = await request(app)
      .post('/api/categories')
      .send({ name: `Fuera ${Date.now()}`, color: '#123456' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('bloquea eliminar categoría con eventos futuros', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .send({ name: `Futuro ${Date.now()}`, color: CATEGORY_COLOR_PALETTE[6] });
    expect(catRes.status).toBe(201);
    createdCategoryIds.push(catRes.body.id);

    const eventRes = await request(app)
      .post('/api/events')
      .send({
        title: 'Evento futuro test',
        startAt: '2099-01-01T10:00:00',
        endAt: '2099-01-01T11:00:00',
        categoryId: catRes.body.id,
      });
    expect(eventRes.status).toBe(201);
    createdEventIds.push(eventRes.body.id);

    const delRes = await request(app).delete(`/api/categories/${catRes.body.id}`);
    expect(delRes.status).toBe(409);
    expect(delRes.body.error.code).toBe('CONFLICT');
  });

  it('elimina categoría con solo eventos pasados y deja el evento sin categoría', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .send({ name: `Pasado ${Date.now()}`, color: CATEGORY_COLOR_PALETTE[7] });
    expect(catRes.status).toBe(201);
    const categoryId = catRes.body.id;
    createdCategoryIds.push(categoryId);

    const eventRes = await request(app)
      .post('/api/events')
      .send({
        title: 'Evento pasado test',
        startAt: '2020-01-01T10:00:00',
        endAt: '2020-01-01T11:00:00',
        categoryId,
      });
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.body.id;
    createdEventIds.push(eventId);

    const delRes = await request(app).delete(`/api/categories/${categoryId}`);
    expect(delRes.status).toBe(204);

    const getEvent = await request(app).get(`/api/events/${eventId}`);
    expect(getEvent.status).toBe(200);
    expect(getEvent.body.categoryId).toBeNull();

    // already deleted from DB; avoid double-delete in afterAll for category
    const idx = createdCategoryIds.indexOf(categoryId);
    if (idx >= 0) createdCategoryIds.splice(idx, 1);
  });

  it('crea y actualiza evento sin categoría', async () => {
    const createRes = await request(app)
      .post('/api/events')
      .send({
        title: 'Sin categoría',
        startAt: '2026-08-01T09:00:00',
        endAt: '2026-08-01T10:00:00',
        categoryId: null,
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.categoryId).toBeNull();
    createdEventIds.push(createRes.body.id);

    const cats = await request(app).get('/api/categories');
    const work = cats.body.find((c: { slug: string }) => c.slug === 'work');
    expect(work).toBeTruthy();

    const updateRes = await request(app)
      .put(`/api/events/${createRes.body.id}`)
      .send({
        title: 'Con categoría',
        startAt: '2026-08-01T09:00:00',
        endAt: '2026-08-01T10:00:00',
        categoryId: work.id,
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.categoryId).toBe(work.id);
  });
});
