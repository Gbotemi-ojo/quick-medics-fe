import {
  slugifyCategory,
  formatCategoryTitle,
  formatNaira,
  formatExpiryMonthYear,
  buildWhatsAppProductUrl,
  mapApiDrugToProduct,
  getPaginationNumbers,
} from '../utils/catalogHelpers';

describe('catalogHelpers', () => {
  test('slugifyCategory and formatCategoryTitle normalize category labels', () => {
    expect(slugifyCategory('Pain Relief')).toBe('pain-relief');
    expect(formatCategoryTitle('ANTIBIOTICS')).toBe('Antibiotics');
    expect(formatCategoryTitle('COUGH COLD AND ALLERGY')).toBe('Cough Cold And Allergy');
  });

  test('formatNaira formats currency cleanly', () => {
    expect(formatNaira(14500)).toBe('₦14,500');
    expect(formatNaira(0)).toBe('₦0');
  });

  test('formatExpiryMonthYear formats valid dates and falls back when empty', () => {
    expect(formatExpiryMonthYear(null)).toBe('Verified fresh stock');
    expect(formatExpiryMonthYear('2028-05-15T00:00:00.000Z')).toMatch(/May 2028/);
  });

  test('buildWhatsAppProductUrl targets QuickMedics WhatsApp with encoded drug name', () => {
    const url = buildWhatsAppProductUrl('Augmentin 625mg');
    expect(url).toContain('https://wa.me/2348163943804?text=');
    expect(decodeURIComponent(url)).toContain('Augmentin 625mg');
  });

  test('mapApiDrugToProduct preserves stock=0, Rx flag, featured flag, and unit', () => {
    const mapped = mapApiDrugToProduct({
      id: 42,
      name: 'Co-Codamol 500/8mg',
      activeIngredient: 'Paracetamol / Codeine',
      price: '3200.00',
      stock: 0,
      volume: 'Pack',
      category: 'ANALGESIC',
      isPrescriptionRequired: true,
      isFeatured: true,
      discountPercent: 10,
    });

    expect(mapped.id).toBe('42');
    expect(mapped.stock).toBe(0);
    expect(mapped.price).toBe(3200);
    expect(mapped.volume).toBe('Pack');
    expect(mapped.isPrescriptionRequired).toBe(true);
    expect(mapped.isFeatured).toBe(true);
    expect(mapped.discount).toBe(10);
  });

  test('getPaginationNumbers generates compact ellipsis pagination for large catalogs', () => {
    expect(getPaginationNumbers(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPaginationNumbers(1, 89)).toEqual([1, 2, '...', 89]);
    expect(getPaginationNumbers(10, 89)).toEqual([1, '...', 9, 10, 11, '...', 89]);
  });
});
