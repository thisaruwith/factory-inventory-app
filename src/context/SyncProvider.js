import React, { createContext, useContext } from "react";
import { useInventorySync } from "../hooks/useInventorySync";

const SyncContext = createContext(null);

export const SyncProvider = ({ children }) => {
  const syncState = useInventorySync();
  return <SyncContext.Provider value={syncState}>{children}</SyncContext.Provider>;
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error("useSync must be used within SyncProvider");
  }
  return context;
};
