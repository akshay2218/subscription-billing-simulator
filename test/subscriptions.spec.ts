import request from 'supertest';
import { expect } from 'chai';
import { createServer } from '../src/app';
import { subscriptionsById, subscriptionIdByDonorId } from '../src/models/subscription';
import { transactions } from '../src/models/transaction';

const app = createServer();

describe('Subscriptions API', () => {
  beforeEach(() => {
    subscriptionsById.clear();
    subscriptionIdByDonorId.clear();
    transactions.length = 0;
  });

  it('creates a subscription and returns enriched fields', async () => {
    const res = await request(app).post('/subscriptions').send({
      donorId: 'donor-1',
      amount: 25.5,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Clean water initiative in India',
      startImmediately: false,
    });
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id');
    expect(res.body.amount).to.equal(25.5);
    expect(res.body.currency).to.equal('USD');
    expect(res.body.amountUsd).to.equal(25.5);
    expect(res.body.tags).to.be.an('array');
    expect(res.body.tags).to.include('clean water');
    expect(res.body.tags).to.include('India');
    expect(res.body.summary).to.be.a('string');
    expect(new Date(res.body.nextChargeAt).getTime()).to.be.greaterThan(new Date(res.body.createdAt).getTime());
  });

  it('validates request body', async () => {
    const res = await request(app).post('/subscriptions').send({
      amount: 10,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'abcdE',
    });
    expect(res.status).to.equal(400);
    expect(res.body).to.have.property('error');
  });

  it('rejects duplicate active subscription for donor', async () => {
    const payload = {
      donorId: 'dup-donor',
      amount: 5,
      currency: 'USD' as const,
      interval: 'monthly' as const,
      campaignDescription: 'Food aid',
    };
    const first = await request(app).post('/subscriptions').send(payload);
    expect(first.status).to.equal(201);
    const second = await request(app).post('/subscriptions').send(payload);
    expect(second.status).to.equal(409);
  });

  it('cancels an active subscription by donorId', async () => {
    await request(app).post('/subscriptions').send({
      donorId: 'to-cancel',
      amount: 10,
      currency: 'USD',
      interval: 'weekly',
      campaignDescription: 'Relief',
    });
    const res = await request(app).delete('/subscriptions/to-cancel');
    expect(res.status).to.equal(200);
    expect(res.body.isActive).to.equal(false);
  });

  it('lists active subscriptions only', async () => {
    await request(app).post('/subscriptions').send({
      donorId: 'active-donor',
      amount: 12,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Relief',
    });
    await request(app).post('/subscriptions').send({
      donorId: 'to-cancel-2',
      amount: 9,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Relief',
    });
    await request(app).delete('/subscriptions/to-cancel-2');
    const list = await request(app).get('/subscriptions');
    expect(list.status).to.equal(200);
    expect(list.body.data).to.be.an('array');
    expect(list.body.data.length).to.equal(1);
    expect(list.body.data[0].donorId).to.equal('active-donor');
  });

  it('rounds amounts to minor units correctly (INR)', async () => {
    const res = await request(app).post('/subscriptions').send({
      donorId: 'rounding',
      amount: 10.125, // -> 1012.5 minor -> rounds to 1013 -> 10.13
      currency: 'INR',
      interval: 'monthly',
      campaignDescription: 'Water work in India',
    });
    expect(res.status).to.equal(201);
    expect(res.body.amount).to.equal(10.13);
  });
});


