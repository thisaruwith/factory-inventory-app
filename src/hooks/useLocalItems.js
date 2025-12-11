import { useEffect, useState } from "react";
import { ItemsRepository } from "../storage/repositories/itemsRepository";

export const useLocalItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const rows = await ItemsRepository.list();
    setItems(rows ?? []);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return { items, loading, refresh };
};
