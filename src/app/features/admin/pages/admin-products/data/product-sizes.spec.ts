import { addCustomSize, toggleSize, toggleSizeStock } from './product-sizes';

describe('product sizes', () => {
  const M = { label: 'M', inStock: true };

  it('should add a size and take it out again', () => {
    expect(toggleSize([], 'M')).toEqual([M]);
    expect(toggleSize([M], 'M')).toEqual([]);
  });
  it('should mark only the chosen size as sold out', () => {
    const sizes = toggleSizeStock([M, { label: 'L', inStock: true }], 'L');
    expect(sizes.map((s) => s.inStock)).toEqual([true, false]);
  });

  it('should add a custom size once, normalized', () => {
    const sizes = [' 2xl ', '2XL', '   ', ''].reduce(addCustomSize, []);
    expect(sizes).toEqual([{ label: '2XL', inStock: true }]);
  });
  it('should not change anything for a size that is not there', () => {
    expect(toggleSizeStock([M], 'XL')).toEqual([M]);
  });
});
