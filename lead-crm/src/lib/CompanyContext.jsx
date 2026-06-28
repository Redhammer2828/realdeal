import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';

const CompanyContext = createContext({ company: null, loading: true, refresh: () => {} });

export function CompanyProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) { setCompany(null); setLoading(false); return; }
    try {
      const { data } = await supabase
        .from('company_members')
        .select('company_id, role, companies(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .single();
      setCompany(data?.companies || null);
    } catch {
      setCompany(null);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [user?.id]);

  return (
    <CompanyContext.Provider value={{ company, loading, refresh: load }}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);
