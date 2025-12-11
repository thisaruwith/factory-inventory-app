import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabaseClient } from "../config/supabaseClient";

const SupabaseContext = createContext(null);

export const SupabaseProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const syncSession = async () => {
      const { data } = await supabaseClient.auth.getSession();
      if (isMounted) {
        setSession(data.session ?? null);
        setInitializing(false);
      }
    };

    syncSession();

    const {
      data: { subscription }
    } = supabaseClient.auth.onAuthStateChange((_event, newSession) => {
      if (isMounted) {
        setSession(newSession ?? null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      client: supabaseClient,
      session,
      setSession,
      initializing
    }),
    [session, initializing]
  );

  return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error("useSupabase must be used inside SupabaseProvider");
  }
  return context;
};
