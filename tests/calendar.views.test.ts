import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { pool } from '../src/config/db';

const app = createApp();

describe('Vistas HTML de calendario (día / semana / mes)', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('GET / por defecto muestra semana con selector de modos', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('calendar-view-switcher');
    expect(res.text).toContain('category-legend-bar-header');
    expect(res.text).toContain('calendar-list-week');
    expect(res.text).toContain('view=month&amp;date=');
    expect(res.text).toContain('view=day&amp;date=');
    expect(res.text).toMatch(/btn-primary[^>]*>Semana</);
    const legendIdx = res.text.indexOf('category-legend-bar');
    const switcherIdx = res.text.indexOf('calendar-view-switcher');
    expect(legendIdx).toBeGreaterThan(-1);
    expect(switcherIdx).toBeGreaterThan(legendIdx);
  });

  it('GET /?view=week&date=… conserva date en enlaces de modo', async () => {
    const res = await request(app).get('/?view=week&date=2026-07-15');
    expect(res.status).toBe(200);
    expect(res.text).toContain('calendar-list-week');
    expect(res.text).toContain('category-legend-bar-header');
    expect(res.text).toContain('view=day&amp;date=2026-07-15');
    expect(res.text).toContain('view=month&amp;date=2026-07-15');
    expect(res.text).toContain('view=week&amp;date=2026-07-08'); // prev week
  });

  it('GET /?view=day&date=… lista el día sin timeline', async () => {
    const res = await request(app).get('/?view=day&date=2026-07-15');
    expect(res.status).toBe(200);
    expect(res.text).toContain('calendar-list-day');
    expect(res.text).toContain('category-legend-bar-header');
    expect(res.text).not.toContain('franja horaria');
    expect(res.text).toContain('view=week&amp;date=2026-07-15');
  });

  it('compat year/month sin date sigue respondiendo mes', async () => {
    const res = await request(app).get('/?year=2026&month=3');
    expect(res.status).toBe(200);
    expect(res.text).toContain('calendar-grid');
    expect(res.text).toContain('Marzo 2026');
  });
});
