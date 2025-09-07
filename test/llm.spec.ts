import { expect } from 'chai';
import { MockLlmService } from '../src/services/llm.service';

describe('MockLlmService', () => {
  it('extracts tags and builds a summary', async () => {
    const llm = new MockLlmService();
    const input = 'Emergency disaster relief and clean water in Nepal and India';
    const res = await llm.analyzeCampaign(input);
    expect(res.tags).to.include('disaster relief');
    expect(res.tags).to.include('clean water');
    expect(res.tags).to.include('Nepal');
    expect(res.tags).to.include('India');
    expect(res.summary).to.be.a('string');
  });
});


