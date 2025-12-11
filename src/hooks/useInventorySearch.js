import { useMemo, useState } from "react";

const normalize = (value) => (value ? value.toLowerCase().trim() : "");

const isExpiringSoon = (item) => {
  if (!item?.expiry_date) {
    return false;
  }
  const expiryDate = new Date(item.expiry_date);
  if (Number.isNaN(expiryDate.getTime())) {
    return false;
  }
  const diffMs = expiryDate.getTime() - Date.now();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= 14;
};

export const useInventorySearch = (items = []) => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [expiringOnly, setExpiringOnly] = useState(false);

  const { statuses, locations } = useMemo(() => {
    const statusSet = new Set();
    const locationSet = new Set();
    items.forEach((item) => {
      if (item?.status) {
        statusSet.add(item.status);
      }
      if (item?.location) {
        locationSet.add(item.location);
      }
    });
    return {
      statuses: Array.from(statusSet).sort(),
      locations: Array.from(locationSet).sort()
    };
  }, [items]);

  const results = useMemo(() => {
    const q = normalize(query);
    return items.filter((item) => {
      if (q) {
        const target = [item.name, item.sku, item.barcode, item.description]
          .filter(Boolean)
          .map(normalize)
          .join(" ");
        if (!target.includes(q)) {
          return false;
        }
      }
      if (statusFilter !== "all" && (item.status ?? "").toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (locationFilter !== "all" && (item.location ?? "") !== locationFilter) {
        return false;
      }
      if (expiringOnly && !isExpiringSoon(item)) {
        return false;
      }
      return true;
    });
  }, [items, query, statusFilter, locationFilter, expiringOnly]);

  const appliedFilters = useMemo(() => {
    let count = 0;
    if (statusFilter !== "all") count += 1;
    if (locationFilter !== "all") count += 1;
    if (expiringOnly) count += 1;
    return count;
  }, [statusFilter, locationFilter, expiringOnly]);

  const clearFilters = () => {
    setStatusFilter("all");
    setLocationFilter("all");
    setExpiringOnly(false);
  };

  return {
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    locationFilter,
    setLocationFilter,
    expiringOnly,
    setExpiringOnly,
    toggleExpiringOnly: () => setExpiringOnly((prev) => !prev),
    results,
    statuses,
    locations,
    appliedFilters,
    clearFilters
  };
};
