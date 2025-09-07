import request from 'supertest';
import { expect } from 'chai';
import { createServer } from '../src/app';

const app = createServer();

describe('404 handler', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).to.equal(404);
    expect(res.body.error).to.equal('Not Found');
  });
});


