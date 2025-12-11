export const warehouseLocations = [
  {
    id: "W1",
    name: "Warehouse A",
    address: "Industrial Park 12",
    rooms: 5,
    latitude: 37.77926,
    longitude: -122.4192,
    capacity: 1200,
    utilized: 0.72,
    lastInspection: "2025-10-12",
    supervisor: "Ivy Chen"
  },
  {
    id: "W2",
    name: "Warehouse B",
    address: "Logistics Hub 4",
    rooms: 8,
    latitude: 37.76826,
    longitude: -122.4292,
    capacity: 1500,
    utilized: 0.58,
    lastInspection: "2025-09-28",
    supervisor: "Marco Silva"
  },
  {
    id: "W3",
    name: "Warehouse C",
    address: "Harbor Road 21",
    rooms: 6,
    latitude: 37.78926,
    longitude: -122.3992,
    capacity: 1100,
    utilized: 0.81,
    lastInspection: "2025-11-02",
    supervisor: "Lena Ortiz"
  }
];

export const getWarehouseById = (id) => warehouseLocations.find((warehouse) => warehouse.id === id);
