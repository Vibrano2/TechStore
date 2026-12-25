import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export const CompareBar = () => {
  const { compareIds, clearCompare, t } = useShop();
  if (compareIds.length === 0) return null;
  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-navy-900 text-white rounded-full shadow-xl px-5 py-3 flex items-center gap-4">
      <span className="text-sm font-medium flex items-center gap-2">
        <Scale size={16} /> {t('compareCount').replace('{count}', String(compareIds.length))}
      </span>
      {compareIds.length >= 2 ? (
        <Link to={`/compare?ids=${compareIds.join(',')}`}
          className="bg-electric-500 hover:bg-electric-600 rounded-full px-4 py-1.5 text-sm font-bold">
          {t('pdpCompare')}
        </Link>
      ) : (
        <span className="text-xs text-neutral-300">{t('compareChooseOneMore')}</span>
      )}
      <button aria-label={t('compareClearSelection')} onClick={clearCompare} className="hover:text-red-300">
        <X size={16} />
      </button>
    </div>
  );
};
