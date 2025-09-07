import request from 'supertest';
import { expect } from 'chai';
import { createServer } from '../src/app';
import { subscriptionsById, subscriptionIdByDonorId } from '../src/models/subscription';
import { transactions } from '../src/models/transaction';

const app = createServer();

describe('Transactions API', () => {
  beforeEach(() => {
    subscriptionsById.clear();
    subscriptionIdByDonorId.clear();
    transactions.length = 0;
  });

  it('processes charges and lists transactions', async () => {
    const create = await request(app).post('/subscriptions').send({
      donorId: 'txn-donor',
      amount: 15,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Disaster relief USA',
      startImmediately: true,
    });
    expect(create.status).to.equal(201);

    const process = await request(app).post('/transactions/process-now');
    expect(process.status).to.equal(200);
    expect(process.body.processed).to.be.a('number');
    expect(process.body.processed).to.be.greaterThan(0);

    const list = await request(app).get('/transactions');
    expect(list.status).to.equal(200);
    expect(list.body.data.length).to.equal(1);
    expect(list.body.data[0].normalizedUsdAmount).to.equal(15);
  });

  it('supports pagination', async () => {
    // create 25 subscriptions, process once
    const promises: Array<Promise<any>> = [];
    for (let i = 0; i < 25; i++) {
      promises.push(
        request(app).post('/subscriptions').send({
          donorId: `s${i}`,
          amount: 1,
          currency: 'USD',
          interval: 'daily',
          campaignDescription: 'Relief',
          startImmediately: true,
        })
      );
    }
    const results = await Promise.all(promises);
    results.forEach((r) => expect(r.status).to.equal(201));

    await request(app).post('/transactions/process-now');

    const page1 = await request(app).get('/transactions?page=1&pageSize=20');
    expect(page1.status).to.equal(200);
    expect(page1.body.data.length).to.equal(20);
    expect(page1.body.meta.totalItems).to.equal(25);
    expect(page1.body.meta.totalPages).to.equal(2);

    const page2 = await request(app).get('/transactions?page=2&pageSize=20');
    expect(page2.status).to.equal(200);
    expect(page2.body.data.length).to.equal(5);
  });
});


