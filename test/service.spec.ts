import { expect } from 'chai';
import { SubscriptionService } from '../src/services/subscription.service';
import { subscriptionsById, subscriptionIdByDonorId } from '../src/models/subscription';
import { transactions } from '../src/models/transaction';

describe('SubscriptionService logic', () => {
  beforeEach(() => {
    subscriptionsById.clear();
    subscriptionIdByDonorId.clear();
    transactions.length = 0;
  });

  it('processes due charges and advances nextChargeAt', async () => {
    const service = new SubscriptionService();
    const sub = await service.create({
      donorId: 'svc1',
      amount: 10,
      currency: 'USD',
      interval: 'daily',
      campaignDescription: 'Relief',
      startImmediately: true,
    });
    const beforeNext = sub.nextChargeAt.getTime();

    const processed = service.processDueCharges(new Date());
    expect(processed.length).to.equal(1);

    const updated = subscriptionsById.get(sub.id)!;
    expect(updated.lastChargedAt).to.be.instanceOf(Date);
    expect(updated.nextChargeAt.getTime()).to.be.greaterThan(beforeNext);
  });
});


