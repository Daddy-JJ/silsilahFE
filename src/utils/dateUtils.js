const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Memformat tanggal ISO/MySQL (YYYY-MM-DD...) menjadi ringkas bergaya arsip Indonesia (mis. "14 Mar 1948").
 * @param {string|null|undefined} rawDate
 * @param {string} fallback
 * @returns {string}
 */
export function formatArchivalDate(rawDate, fallback = '') {
  if (!rawDate) return fallback;
  const ymd = String(rawDate).split('T')[0];
  const parts = ymd.split('-');
  if (parts.length !== 3) return ymd || fallback;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (!year || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return ymd || fallback;
  }
  return `${day} ${BULAN_ID[monthIdx]} ${year}`;
}
