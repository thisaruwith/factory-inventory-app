import { useEffect, useRef, useState } from "react";
import { useSupabase } from "../context/SupabaseProvider";

export const useShelves = () => {
  const { client, session } = useSupabase();
  const [shelves, setShelves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const activeRef = useRef(true);

  useEffect(() => () => {
    activeRef.current = false;
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!session) {
        setShelves([]);
        setLoading(false);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);
      const { data, error: queryError } = await client
        .from("Shelves")
        .select("id,room_id,label,capacity")
        .order("label", { ascending: true });
      if (!activeRef.current) return;
      if (queryError) {
        setError(queryError.message);
      } else {
        setShelves(data ?? []);
      }
      setLoading(false);
    };

    activeRef.current = true;
    load();
  }, [client, session]);

  return { shelves, loading, error };
};
