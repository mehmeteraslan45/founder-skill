-- SADECE TEST VERİSİ. Gerçek parsel, analiz veya müşteri değildir.
BEGIN;
INSERT INTO olive_variety(name) VALUES ('Memecik'),('Ayvalık');
INSERT INTO parcel(code,province,district,area_da,irrigation,avg_tree_age_y) VALUES ('TEST-P1','TEST-IL','TEST-ILCE',10,'kuru',40);
INSERT INTO parcel_variety VALUES (1,1,300);
INSERT INTO harvest_lot(code,parcel_id,variety_id,harvest_start,method,maturity_index,container_type,olive_kg)
  VALUES ('H-TEST-1',1,1,'2026-10-20 08:00+03','el',1.5,'kasa',1000);
INSERT INTO mill(name,system) VALUES ('TEST-FABRIKA','2_faz');
INSERT INTO processing_run(code,mill_id,started_at,malax_temp_c,malax_minutes,inert_gas,oil_kg)
  VALUES ('P-TEST-1',1,'2026-10-20 14:00+03',24,35,true,130);
INSERT INTO processing_input VALUES (1,1,1000);
INSERT INTO storage_tank(code,capacity_l) VALUES ('T-TEST-1',1000);
INSERT INTO tank_fill(tank_id,processing_run_id,filled_at,liters) VALUES (1,1,'2026-10-20 18:00+03',140);
INSERT INTO product(sku,line,name,volume_ml,pack_type,channel) VALUES ('TEST-EH-500','EARLY HARVEST','Test Ürün',500,'cam_koyu','both');
INSERT INTO bottling_lot(lot_code,product_id,tank_id,bottled_at,best_before,units,harvest_year)
  VALUES ('L-TEST-1',1,1,'2026-11-15','2028-05-15',200,'2026/27');
INSERT INTO lab(name) VALUES ('TEST-LAB');
INSERT INTO lab_analysis(lab_id,sampled_at,bottling_lot_id,ffa_pct,peroxide_meq,k232,k268,delta_k)
  VALUES (1,'2026-11-16',1,0.2,5,1.8,0.12,0.0);
INSERT INTO sensory_panel(lab_analysis_id,median_fruity,median_bitter,median_pungent,median_defect,fruity_type,category_result)
  VALUES (1,5,4,4.5,0,'yesil','naturel_sizma');
INSERT INTO account(name,type,country) VALUES ('TEST RESTORAN','restoran','DE');
INSERT INTO contact(account_id,full_name,lawful_basis,consent_at) VALUES (1,'Test Şef','acik_riza',now());
INSERT INTO sample_request(account_id,contact_id,status) VALUES (1,1,'gonderildi');
INSERT INTO sample_item VALUES (1,1,1);
INSERT INTO sales_order(account_id,currency,incoterm) VALUES (1,'EUR','DAP');
INSERT INTO order_line(order_id,product_id,bottling_lot_id,qty,unit_price) VALUES (1,1,1,12,1);
COMMIT;
