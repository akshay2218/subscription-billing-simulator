import { expect } from 'chai';
import { parsePageParams, paginate } from '../src/shared/pagination';

describe('Pagination utilities', () => {
  it('parses page params with defaults and clamps', () => {
    const a = parsePageParams({});
    expect(a.page).to.equal(1);
    expect(a.pageSize).to.equal(20);

    const b = parsePageParams({ page: '-5', pageSize: '1000' });
    expect(b.page).to.equal(1);
    expect(b.pageSize).to.equal(100);
  });

  it('paginates arrays and returns meta', () => {
    const items = Array.from({ length: 45 }, (_v, i) => i);
    const { data, meta } = paginate(items, { page: 2, pageSize: 20 });
    expect(data.length).to.equal(20);
    expect(data[0]).to.equal(20);
    expect(meta.totalItems).to.equal(45);
    expect(meta.totalPages).to.equal(3);
  });
});


