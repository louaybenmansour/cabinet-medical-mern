import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';

// Hook personnalisé réutilisable : charge des données GET depuis l'API
export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // useCallback : la fonction ne change que si l'URL change
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(url);
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url]);

  // useEffect : lance le chargement au montage du composant (et quand l'URL change)
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // refetch permet de recharger après un ajout / une suppression
  return { data, setData, loading, error, refetch: fetchData };
}
