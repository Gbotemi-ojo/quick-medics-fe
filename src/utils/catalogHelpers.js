import { WHATSAPP_NUMBER } from '../api';

export const slugifyCategory = (name = '') =>
  encodeURIComponent(name.trim().toLowerCase().replace(/\s+/g, '-'));

export const formatCategoryTitle = (name = '') => {
  if (!name) return 'General';
  return name
    .toLowerCase()
    .split(' ')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
};

export const formatNaira = (amount) => {
  const n = Number(amount || 0);
  return `₦${n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

export const formatExpiryMonthYear = (expiryDate) => {
  if (!expiryDate) return 'Verified fresh stock';
  const d = new Date(expiryDate);
  if (isNaN(d.getTime())) return 'Verified fresh stock';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const buildWhatsAppProductUrl = (productName) => {
  const msg = encodeURIComponent(
    `Hello QuickMedics Pharmacist, I would like to ask about "${productName}".`
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
};

export const buildWhatsAppGeneralUrl = (customText) => {
  const msg = encodeURIComponent(
    customText || 'Hello QuickMedics Pharmacist, I would like to speak with a pharmacist.'
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
};

export const mapApiDrugToProduct = (item) => {
  const stock = item.stock !== undefined && item.stock !== null ? Number(item.stock) : 10;
  const price = Number(item.price ?? item.retailPrice ?? 0);
  const discount = Number(item.discountPercent ?? item.discount ?? 0);

  return {
    id: String(item.id),
    productName: item.name || item.productName || 'Medication',
    activeIngredient: item.activeIngredient || '',
    imgUrl: item.image || item.imageUrl || item.imgUrl || '',
    category: item.category || 'General',
    volume: item.volume || 'Unit',
    price,
    stock,
    discount,
    isFeatured: Boolean(item.isFeatured),
    isPrescriptionRequired: Boolean(item.isPrescriptionRequired),
    expiry: item.expiry || item.expiryDate || null,
    tags: item.tags || '',
    description: item.description || '',
    usageWarnings: item.usageWarnings || '',
    isBundle: Boolean(item.isBundle),
  };
};

export const getPaginationNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  if (currentPage > 3) pages.push('...');
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (currentPage < totalPages - 2) pages.push('...');
  pages.push(totalPages);
  return pages;
};
