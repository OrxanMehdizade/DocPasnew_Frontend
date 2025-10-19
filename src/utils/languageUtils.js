// Utility functions for handling multilingual data

/**
 * Get the appropriate name field based on the current language
 * @param {Object} item - Object with Name, NameEn, NameAz, NameRu fields
 * @param {string} language - Current language ('en', 'az', 'ru')
 * @returns {string} - The name in the appropriate language
 */
export const getLocalizedName = (item, language) => {
  if (!item) return '';
  
  console.log("getLocalizedName - Item:", item);
  console.log("getLocalizedName - Language:", language);
  
  let result = '';
  switch (language) {
    case 'az':
      result = item.NameAz || item.nameAz || item.Name || item.name || '';
      break;
    case 'ru':
      result = item.NameRu || item.nameRu || item.Name || item.name || '';
      break;
    case 'en':
    default:
      result = item.NameEn || item.nameEn || item.Name || item.name || '';
      break;
  }
  
  console.log("getLocalizedName - Result:", result);
  return result;
};

/**
 * Get localized names for an array of items
 * @param {Array} items - Array of objects with multilingual name fields
 * @param {string} language - Current language ('en', 'az', 'ru')
 * @returns {Array<string>} - Array of names in the appropriate language
 */
export const getLocalizedNames = (items, language) => {
  if (!items || !Array.isArray(items)) return [];
  
  return items.map(item => getLocalizedName(item, language));
};

/**
 * Get localized name for a single item, with fallback
 * @param {Object} item - Object with multilingual name fields
 * @param {string} language - Current language ('en', 'az', 'ru')
 * @returns {string} - The name in the appropriate language
 */
export const getLocalizedItemName = (item, language) => {
  if (!item) return 'N/A';
  
  const localizedName = getLocalizedName(item, language);
  return localizedName || 'N/A';
};
