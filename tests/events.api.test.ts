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

  describe('búsqueda por título (q)', () => {
    const searchIds: number[] = [];

    afterAll(async () => {
      for (const id of searchIds) {
        await pool.query('DELETE FROM events WHERE id = ?', [id]);
      }
    });

    async function createSearchEvent(payload: {
      title: string;
      description?: string | null;
      location?: string | null;
      startAt: string;
      endAt: string;
    }) {
      const res = await request(app)
        .post('/api/events')
        .send({
          allDay: false,
          categoryId,
          description: payload.description ?? null,
          location: payload.location ?? null,
          ...payload,
        });
      expect(res.status).toBe(201);
      searchIds.push(res.body.id);
      return res.body as { id: number; title: string };
    }

    it('encuentra por coincidencia en título (case-insensitive) en cualquier fecha', async () => {
      await createSearchEvent({
        title: 'Alpha Standup Zenit',
        startAt: '2025-01-15T09:00:00',
        endAt: '2025-01-15T09:30:00',
      });
      await createSearchEvent({
        title: 'Otro evento',
        startAt: '2027-12-01T10:00:00',
        endAt: '2027-12-01T11:00:00',
      });

      const res = await request(app).get('/api/events?q=standup');
      expect(res.status).toBe(200);
      expect(res.body.some((e: { title: string }) => e.title === 'Alpha Standup Zenit')).toBe(
        true,
      );
      expect(res.body.every((e: { title: string }) => /standup/i.test(e.title))).toBe(true);
    });

    it('no busca en descripción ni lugar', async () => {
      await createSearchEvent({
        title: 'Sin match en titulo',
        description: 'palabraunicaXYZ en desc',
        location: null,
        startAt: '2026-03-01T09:00:00',
        endAt: '2026-03-01T10:00:00',
      });
      await createSearchEvent({
        title: 'Sin match lugar',
        description: null,
        location: 'palabraunicaXYZ sala',
        startAt: '2026-03-02T09:00:00',
        endAt: '2026-03-02T10:00:00',
      });

      const res = await request(app).get('/api/events?q=palabraunicaXYZ');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('busca desde el primer carácter', async () => {
      await createSearchEvent({
        title: 'Qúnico evento',
        startAt: '2026-04-01T08:00:00',
        endAt: '2026-04-01T09:00:00',
      });

      const res = await request(app).get(
        `/api/events?q=${encodeURIComponent('Q')}`,
      );
      expect(res.status).toBe(200);
      expect(res.body.some((e: { title: string }) => e.title === 'Qúnico evento')).toBe(true);
    });

    it('devuelve lista vacía sin coincidencias', async () => {
      const res = await request(app).get('/api/events?q=zzzsincoincidencias999');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('con q ignora from/to', async () => {
      await createSearchEvent({
        title: 'FueraDeRango Buscable',
        startAt: '2030-06-15T12:00:00',
        endAt: '2030-06-15T13:00:00',
      });

      const res = await request(app).get(
        '/api/events?q=FueraDeRango&from=2026-01-01T00:00:00&to=2026-01-31T23:59:59',
      );
      expect(res.status).toBe(200);
      expect(
        res.body.some((e: { title: string }) => e.title === 'FueraDeRango Buscable'),
      ).toBe(true);
    });

    it('limita resultados a 25', async () => {
      for (let i = 0; i < 26; i += 1) {
        await createSearchEvent({
          title: `LimiteBusqueda ${String(i).padStart(2, '0')}`,
          startAt: `2026-05-${String((i % 28) + 1).padStart(2, '0')}T09:00:00`,
          endAt: `2026-05-${String((i % 28) + 1).padStart(2, '0')}T10:00:00`,
        });
      }

      const res = await request(app).get('/api/events?q=LimiteBusqueda');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(25);
    });
  });
});
