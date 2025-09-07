import request from 'supertest';
import { expect } from 'chai';
import { createServer } from '../src/app';
const app = createServer();
describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal('ok');
  });
});
