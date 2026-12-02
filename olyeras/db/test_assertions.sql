\set ON_ERROR_STOP on
DO $$
DECLARE n int; h numeric;
BEGIN
  SELECT count(*), max(hours_harvest_to_mill) INTO n, h FROM v_lot_trace WHERE lot_code='L-TEST-1';
  IF n <> 1 THEN RAISE EXCEPTION 'v_lot_trace: beklenen 1 satır, gelen %', n; END IF;
  IF h <> 6 THEN RAISE EXCEPTION 'hasat->sıkım süresi 6 saat olmalı, gelen %', h; END IF;
  SELECT count(*) INTO n FROM v_recall WHERE harvest_code='H-TEST-1' AND account='TEST RESTORAN';
  IF n <> 1 THEN RAISE EXCEPTION 'v_recall başarısız'; END IF;
  -- KVKK kısıtı: açık rıza tarihsiz kabul edilmemeli
  BEGIN
    INSERT INTO contact(account_id,full_name,lawful_basis) VALUES (1,'X','acik_riza');
    RAISE EXCEPTION 'KVKK CHECK çalışmadı';
  EXCEPTION WHEN check_violation THEN NULL; END;
  -- Duyusal skor aralık kontrolü
  BEGIN
    INSERT INTO sensory_panel(lab_analysis_id,median_fruity) VALUES (1,11);
    RAISE EXCEPTION 'duyusal aralık CHECK çalışmadı';
  EXCEPTION WHEN check_violation THEN NULL; END;
  RAISE NOTICE 'TÜM TESTLER GEÇTİ';
END $$;
