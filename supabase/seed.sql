begin;

insert into public."Warehouses" (id, name, address, latitude, longitude, contact_name, contact_phone)
values
  ('0b1f5eb0-2a2d-43fd-aa14-68bc35cdbd22', 'Oakland Distribution Center', '123 Maritime St, Oakland, CA', 37.8083, -122.2923, 'Alex Chen', '+1 (415) 555-0112'),
  ('d927b6f5-6801-4a3a-8b47-02c2d57f075e', 'Fremont Assembly Hub', '5000 Auto Mall Pkwy, Fremont, CA', 37.5439, -121.9822, 'Priya Patel', '+1 (510) 555-0188'),
  ('f0e6c8de-b41f-4be1-9615-3d35283b8b1d', 'San Jose Cold Storage', '2100 N 1st St, San Jose, CA', 37.3791, -121.9229, 'Miguel Ruiz', '+1 (408) 555-0199')
on conflict (id)
  do update set
    name = excluded.name,
    address = excluded.address,
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    contact_name = excluded.contact_name,
    contact_phone = excluded.contact_phone;

insert into public."Rooms" (id, warehouse_id, name, level, notes)
values
  ('c4f0f5c7-62de-49d5-823a-12c5802d69f0', '0b1f5eb0-2a2d-43fd-aa14-68bc35cdbd22', 'Dock A', 'Ground', 'Inbound staging lanes'),
  ('8bf4a01f-5790-4a26-8db8-6e6b51cae5de', '0b1f5eb0-2a2d-43fd-aa14-68bc35cdbd22', 'Cold Room', 'Level 1', 'Refrigerated'),
  ('de89ff93-0a55-49bd-a144-9ae418eb2c39', 'd927b6f5-6801-4a3a-8b47-02c2d57f075e', 'Packing Line', 'Level 2', 'Finished goods buffer'),
  ('74e21e6f-2f6b-4a39-beb4-2e7286213b6e', 'f0e6c8de-b41f-4be1-9615-3d35283b8b1d', 'Freezer Wing', 'Ground', 'Frozen storage')
on conflict (id)
  do update set
    warehouse_id = excluded.warehouse_id,
    name = excluded.name,
    level = excluded.level,
    notes = excluded.notes;

insert into public."Shelves" (id, room_id, label, capacity)
values
  ('5ec8f3d1-6090-4b42-b839-7cb7b1f3c3c8', 'c4f0f5c7-62de-49d5-823a-12c5802d69f0', 'Dock-A-01', 60),
  ('d01003b4-7595-4f45-8f43-6827b0b6dadd', '8bf4a01f-5790-4a26-8db8-6e6b51cae5de', 'Cold-01', 40),
  ('f4b5b706-6d6b-4b2b-87fe-5e86ab231d4c', 'de89ff93-0a55-49bd-a144-9ae418eb2c39', 'Pack-02', 80),
  ('6d3e7e1e-4968-4aad-904c-072afd3f1c66', '74e21e6f-2f6b-4a39-beb4-2e7286213b6e', 'Freezer-03', 120)
on conflict (id)
  do update set
    room_id = excluded.room_id,
    label = excluded.label,
    capacity = excluded.capacity;

insert into public."Items" (id, warehouse_id, room_id, shelf_id, name, sku, barcode, quantity, unit, expiry_date, description, status)
values
  ('6c7296c5-01cd-4a3f-ae0c-46880d6ddd45', '0b1f5eb0-2a2d-43fd-aa14-68bc35cdbd22', 'c4f0f5c7-62de-49d5-823a-12c5802d69f0', '5ec8f3d1-6090-4b42-b839-7cb7b1f3c3c8', 'Steel Fasteners - M8', 'FAST-M8', '8800123412345', 4200, 'pcs', null, 'Primary inbound hardware SKU', 'active'),
  ('12a9a42c-17a6-4a30-81f2-5b0105b981df', '0b1f5eb0-2a2d-43fd-aa14-68bc35cdbd22', '8bf4a01f-5790-4a26-8db8-6e6b51cae5de', 'd01003b4-7595-4f45-8f43-6827b0b6dadd', 'Resin Pellets - R90', 'RES-R90', '8800456112233', 1850, 'kg', '2026-02-12', 'Humidity controlled resin batch', 'active'),
  ('ba41f195-eb38-4a12-a88b-0d2157d74b70', 'd927b6f5-6801-4a3a-8b47-02c2d57f075e', 'de89ff93-0a55-49bd-a144-9ae418eb2c39', 'f4b5b706-6d6b-4b2b-87fe-5e86ab231d4c', 'Finished Actuator Kits', 'KIT-ACT', '8800778899001', 640, 'sets', null, 'Finished goods ready for outbound', 'active'),
  ('c8896d2d-6517-4cb8-8dbe-4ff3181ac7d6', 'f0e6c8de-b41f-4be1-9615-3d35283b8b1d', '74e21e6f-2f6b-4a39-beb4-2e7286213b6e', '6d3e7e1e-4968-4aad-904c-072afd3f1c66', 'Cold Chain Bearings', 'BRG-COLD', '8800199955552', 280, 'crates', '2025-12-01', 'Temperature sensitive bearings', 'active')
on conflict (id)
  do update set
    warehouse_id = excluded.warehouse_id,
    room_id = excluded.room_id,
    shelf_id = excluded.shelf_id,
    name = excluded.name,
    sku = excluded.sku,
    barcode = excluded.barcode,
    quantity = excluded.quantity,
    unit = excluded.unit,
    expiry_date = excluded.expiry_date,
    description = excluded.description,
    status = excluded.status;


INSERT INTO "public"."Warehouses"
(id, name, address, latitude, longitude, contact_name, contact_phone, created_at)
VALUES
('f2b8428a-9934-4c75-b32b-f1eaa732e201', 'Outlet Colombo 01', 'No.15 York St, Colombo 01', '6.9330', '79.8500', 'N. Perera', '0771234567', NOW()),
('8eb7ef0d-6dea-4f66-9820-ff96922c3290', 'Outlet Colombo 07', '43 Ward Pl, Colombo 07', '6.9095', '79.8645', 'S. Fernando', '0772345678', NOW()),
('e3fb9876-d7fc-4e6b-ae7a-0a93152ff3cb', 'Outlet Colombo 10', 'Castle St, Colombo 10', '6.9271', '79.8651', 'I. Jayasuriya', '0773456789', NOW()),
('bd718f57-b15a-4d75-b922-39b1c7980547', 'Outlet Kandy City', 'Dalada Veediya, Kandy', '7.2906', '80.6337', 'Mahinda Silva', '0774567890', NOW()),
('2df83d11-11e8-4f17-bf4d-128623bb3378', 'Outlet Galle Fort', 'Church St, Galle', '6.0329', '80.2168', 'R. Senanayake', '0775678901', NOW()),
('c4842ad0-dbfc-4b99-aa13-431eab075d51', 'Outlet Negombo', 'Lewis Pl, Negombo', '7.2305', '79.8465', 'Dilani Jayawardena', '0776789012', NOW()),
('271a8411-e0ab-4b72-8d0e-fdc8342af259', 'Outlet Kurunegala', 'No.42 Colombo Rd, Kurunegala', '7.4863', '80.3647', 'Ruwan Abeysekara', '0777890123', NOW()),
('4bdc18de-b420-4e29-90f4-162d46427848', 'Outlet Gampaha', 'Court Rd, Gampaha', '7.0917', '79.9990', 'Anushka Rodrigo', '0778901234', NOW()),
('5d893fd8-56c6-49e0-a847-b3c5e3a9eaf4', 'Outlet Matara', 'Beach Rd, Matara', '5.9485', '80.5350', 'Kamal Dias', '0779012345', NOW()),
('e022f552-7e8e-4af7-b313-d892a58d2206', 'Outlet Jaffna City', 'Hospital Rd, Jaffna', '9.6615', '80.0255', 'V. Sutharsan', '0770123456', NOW());

INSERT INTO "public"."Rooms"
(id, warehouse_id, name, level, notes, created_at)
VALUES
-- Outlet 1
('e5b0b5d7-b6fb-4b30-9a71-bfdb5a1d1c10', 'f2b8428a-9934-4c75-b32b-f1eaa732e201', 'Storage Room', 'Ground', 'Main storage', NOW()),
('438eaf18-dad1-4b24-928e-70c7fa503f00', 'f2b8428a-9934-4c75-b32b-f1eaa732e201', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 2
('a06dc488-3ce7-49d7-ad0d-e57e61a6e9fc', '8eb7ef0d-6dea-4f66-9820-ff96922c3290', 'Storage Room', 'Ground', 'Main storage', NOW()),
('dc8be96b-e113-4057-b567-e9f396f7cf3e', '8eb7ef0d-6dea-4f66-9820-ff96922c3290', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 3
('ab0c89bc-bf62-42df-a6c4-f616f933d72c', 'e3fb9876-d7fc-4e6b-ae7a-0a93152ff3cb', 'Storage Room', 'Ground', 'Main storage', NOW()),
('4c8fff84-b685-4bbd-94cd-e14db113356c', 'e3fb9876-d7fc-4e6b-ae7a-0a93152ff3cb', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 4
('2e50d7e2-0432-4e4f-8df4-f3075fdaa838', 'bd718f57-b15a-4d75-b922-39b1c7980547', 'Storage Room', 'Ground', 'Main storage', NOW()),
('87d443ae-4f5f-4c32-bc71-fc57acdc1c59', 'bd718f57-b15a-4d75-b922-39b1c7980547', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 5
('8ff5c4d2-5fd0-4245-88ab-c829336f2ada', '2df83d11-11e8-4f17-bf4d-128623bb3378', 'Storage Room', 'Ground', 'Main storage', NOW()),
('511641cf-6675-4b40-b697-8bc5bdfc40f0', '2df83d11-11e8-4f17-bf4d-128623bb3378', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 6
('5e3e2691-aa8f-483b-b514-a6e9ab11bc5a', 'c4842ad0-dbfc-4b99-aa13-431eab075d51', 'Storage Room', 'Ground', 'Main storage', NOW()),
('f2feaa51-4061-4e2e-b742-a527fd4eafcd', 'c4842ad0-dbfc-4b99-aa13-431eab075d51', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 7
('98809330-46a0-44ad-bdd9-9007d4b43e1b', '271a8411-e0ab-4b72-8d0e-fdc8342af259', 'Storage Room', 'Ground', 'Main storage', NOW()),
('fdb5f82b-8c1e-4a61-afe1-553db1dc497f', '271a8411-e0ab-4b72-8d0e-fdc8342af259', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 8
('0d8c7b3b-bb11-46b0-97bc-6a53dd5de732', '4bdc18de-b420-4e29-90f4-162d46427848', 'Storage Room', 'Ground', 'Main storage', NOW()),
('89f70fcf-3a0b-4ba9-abcc-972dd133b7f9', '4bdc18de-b420-4e29-90f4-162d46427848', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 9
('eda8ddbe-63a1-4218-b9f6-fbd92df66c55', '5d893fd8-56c6-49e0-a847-b3c5e3a9eaf4', 'Storage Room', 'Ground', 'Main storage', NOW()),
('689f0ea1-e028-4e17-8585-8e4afa5ef853', '5d893fd8-56c6-49e0-a847-b3c5e3a9eaf4', 'Front Display', 'Level 1', 'Customer area', NOW()),

-- Outlet 10
('16518039-e304-4c3d-a37a-17a1e6ead1ab', 'e022f552-7e8e-4af7-b313-d892a58d2206', 'Storage Room', 'Ground', 'Main storage', NOW()),
('dc52a8c2-9a8d-4515-a22b-0bb899f14365', 'e022f552-7e8e-4af7-b313-d892a58d2206', 'Front Display', 'Level 1', 'Customer area', NOW());

commit;
