import { useCallback, useEffect, useState } from "react";
import { InventoryService } from "../services/inventoryService";
import { ItemsRepository } from "../storage/repositories/itemsRepository";
import { checkOnline, listenNetwork } from "../utils/network";
import { useSupabase } from "../context/SupabaseProvider";

export const useInventorySync = () => {
  const { session } = useSupabase();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [error, setError] = useState(null);

  const syncFromServer = useCallback(async () => {
    if (!session) {
      setError("Sign in to sync inventory");
      return;
    }
    setIsSyncing(true);
    setError(null);
    try {
      const online = await checkOnline();
      if (!online) {
        throw new Error("Offline • sync postponed");
      }
      const remoteItems = await InventoryService.fetchItems();
      const timestamp = Date.now();
      for (const item of remoteItems) {
        await ItemsRepository.save({
          id: item.id,
          warehouse_id: item.warehouse_id,
          room_id: item.room_id,
          shelf_id: item.shelf_id,
          name: item.name,
          sku: item.sku,
          barcode: item.barcode,
          quantity: item.quantity,
          unit: item.unit,
          expiry_date: item.expiry_date,
          description: item.description,
          status: item.status,
          updated_at: timestamp,
          synced: true
        });
      }
      setLastSync(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSyncing(false);
    }
  }, [session]);

  useEffect(() => {
    const unsubscribe = listenNetwork((state) => {
      if (state.isConnected && state.isInternetReachable) {
        syncFromServer();
      }
    });
    return () => unsubscribe();
  }, [syncFromServer]);

  useEffect(() => {
    if (session) {
      syncFromServer();
    } else {
      setLastSync(null);
    }
  }, [session, syncFromServer]);

  return { isSyncing, lastSync, error, syncNow: syncFromServer };
};
