import React from 'react';
import { useShop } from '../../context/ShopContext';

// Legal-page chrome (audit M8). The legal body stays German on
// purpose: for a German shop the German text is the legally binding
// version, and a machine translation could change its meaning.
// Non-German UI languages get this notice in their language instead
// of a silently untranslated page.
export const LegalNotice: React.FC = () => {
  const { t, language } = useShop();
  if (language === 'de') return null;
  return (
    <p
      role="note"
      className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
    >
      {t('legalGermanNotice')}
    </p>
  );
};
