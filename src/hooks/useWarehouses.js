import { useCallback, useEffect, useRef, useState } from "react";
import { useSupabase } from "../context/SupabaseProvider";

export const useWarehouses = () => {
  const { client, session } = useSupabase();
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const activeRef = useRef(true);

  useEffect(() => () => {
    activeRef.current = false;
  }, []);

  const load = useCallback(async () => {
    if (!session) {
      setWarehouses([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: queryError } = await client
      .from("Warehouses")
      .select("id,name,address,latitude,longitude,contact_name,contact_phone")
      .order("created_at", { ascending: true });
    if (!activeRef.current) return;
    if (queryError) {
      setError(queryError.message);
    } else {
      setWarehouses(data ?? []);
    }
    setLoading(false);
  }, [client, session]);

  useEffect(() => {
    activeRef.current = true;
    load();
  }, [load]);

  return { warehouses, loading, error, refresh: load };
};
