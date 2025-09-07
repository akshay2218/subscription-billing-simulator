import { LLM_MAX_TAGS, LLM_SUMMARY_MAX_LENGTH } from '../shared/constants';

export interface CampaignAnalysis {
  tags: string[];
  summary: string;
}

export interface LlmService {
  analyzeCampaign(description: string): Promise<CampaignAnalysis>;
}

// Mock LLM implementation. In a real service, integrate with OpenAI/Vertex/etc.
export class MockLlmService implements LlmService {
  async analyzeCampaign(description: string): Promise<CampaignAnalysis> {
    const lower = description.toLowerCase();
    const tags = new Set<string>();
    if (/(earthquake|flood|disaster|relief)/i.test(description)) tags.add('disaster relief');
    if (/(water|clean water|sanitation)/i.test(description)) tags.add('clean water');
    if (/(food|hunger|nutrition)/i.test(description)) tags.add('food aid');
    // naive geo extraction
    const geoMatches = lower.match(/nepal|india|usa|uk|europe|africa|asia/gi);
    if (geoMatches) geoMatches.forEach((g) => tags.add(capitalize(g)));

    const limitedTags = Array.from(tags).slice(0, LLM_MAX_TAGS);
    const summary = truncate(
      `This campaign focuses on ${limitedTags.join(', ') || 'humanitarian aid'}: ${description.trim()}`,
      LLM_SUMMARY_MAX_LENGTH,
    );
    return { tags: limitedTags, summary };
  }
}

function truncate(input: string, max: number): string {
  if (input.length <= max) return input;
  return input.slice(0, max - 1) + '…';
}

function capitalize(input: string): string {
  return input.charAt(0).toUpperCase() + input.slice(1);
}


