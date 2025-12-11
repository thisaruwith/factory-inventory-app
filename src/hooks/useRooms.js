import { useEffect, useRef, useState } from "react";
import { useSupabase } from "../context/SupabaseProvider";

export const useRooms = () => {
  const { client, session } = useSupabase();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const activeRef = useRef(true);

  useEffect(() => () => {
    activeRef.current = false;
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!session) {
        setRooms([]);
        setLoading(false);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);
      const { data, error: queryError } = await client
        .from("Rooms")
        .select("id,warehouse_id,name,level,notes")
        .order("name", { ascending: true });
      if (!activeRef.current) return;
      if (queryError) {
        setError(queryError.message);
      } else {
        setRooms(data ?? []);
      }
      setLoading(false);
    };

    activeRef.current = true;
    load();
  }, [client, session]);

  return { rooms, loading, error };
};
