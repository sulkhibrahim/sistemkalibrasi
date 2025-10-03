create or replace function public.get_full_certificate(cert_id bigint)
returns jsonb
language plpgsql
as $$
declare
  result jsonb;
begin
  with cert as (
    select c.id,
           c.no_certificate,
           c.no_order,
           c.no_identification,
           c.authorization,
           c.issue_date,
           c.station,
           c.instrument
    from public.certificate c
    where c.id = cert_id
  ), inst as (
    select i.* from public.instrument i
    join cert on cert.instrument = i.id
  ), links as (
    select isr.instrument, isr.sensor_cal_result from public.instrument_sensor isr
    join cert on cert.instrument = isr.instrument
  ), cal as (
    select cr.* from public.calibration_result cr
    join links on links.sensor_cal_result = cr.id
  ), notes as (
    select n.* from public.notes n
    where n.id in (select distinct note from cal where note is not null)
  ), std as (
    select nis.notes, nis.instrumen_standard from public.notes_instrumen_standard nis
    where nis.notes in (select id from notes)
  )
  select jsonb_build_object(
    'no_certificate', cert.no_certificate,
    'no_order', cert.no_order,
    'no_identification', cert.no_identification,
    'authorization', cert.authorization,
    'issue_date', cert.issue_date,
    'station', cert.station,
    'instrument', jsonb_build_object(
      'manufacturer', inst.manufacturer,
      'type', inst.type,
      'serial_number', inst.serial_number,
      'others', inst.others,
      'name', inst.name
    ),
    'instrument_sensor_results', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'sensor_mode', 'pick',
            'sensor_id', cal.sensor,
            'calibration_result', jsonb_build_object(
              'calibration_date_start', cal.calibration_date_start,
              'calibration_date_end', cal.calibration_date_end,
              'calibration_place', cal.calibration_place,
              'environment', cal.environment,
              'table_result', cal.table_result,
              'note', case when cal.note is not null then (
                select jsonb_build_object(
                  'traceable_to_si_through', n.traceable_to_si_through,
                  'reference_document', n.reference_document,
                  'calibration_methode', n.calibration_methode,
                  'others', n.others,
                  'instrumen_standard', coalesce(
                    (
                      select jsonb_agg(jsonb_build_object('sensor_id', s.instrumen_standard))
                      from std s where s.notes = n.id
                    ), '[]'::jsonb
                  )
                ) from notes n where n.id = cal.note
              ) else null end
            )
          )
        ) from cal
      ), '[]'::jsonb
    )
  ) into result
  from cert, inst
  limit 1;

  return result;
end;
$$;

CREATE OR REPLACE FUNCTION public.update_full_certificate(cert_id bigint, payload jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_instr_id bigint;
  r record;
  cr record;
  n_id bigint;
  sr record;
  v_std_sensor_id bigint;
begin
  -- fetch instrument id from certificate
  select instrument into v_instr_id from certificate where id = cert_id;
  if v_instr_id is null then
    raise exception 'Certificate not found';
  end if;

  -- update certificate basic fields
  update certificate set
    no_certificate = payload->>'no_certificate',
    no_order = payload->>'no_order',
    no_identification = payload->>'no_identification',
    "authorization" = nullif((payload->>'authorization')::text, '')::bigint,
    issue_date = (payload->>'issue_date')::date,
    station = nullif((payload->>'station')::text, '')::bigint,
    updated_at = now()
  where id = cert_id;

  -- update instrument
  update instrument set
    manufacturer = payload->'instrument'->>'manufacturer',
    type = nullif(payload->'instrument'->>'type', '')::text,
    serial_number = nullif(payload->'instrument'->>'serial_number', '')::text,
    others = nullif(payload->'instrument'->>'others', '')::text,
    name = payload->'instrument'->>'name'
  where id = v_instr_id;

  -- collect related calibration_result and notes to delete
  for cr in
    select c.id as cal_id, c.note as note_id
    from instrument_sensor isr
    join calibration_result c on c.id = isr.sensor_cal_result
    where isr.instrument = v_instr_id
  loop
    -- delete standards links for this note
    if cr.note_id is not null then
      delete from notes_instrumen_standard where notes = cr.note_id;
      delete from notes where id = cr.note_id;
    end if;
    -- delete linkage and calibration result
    delete from instrument_sensor where instrument = v_instr_id and sensor_cal_result = cr.cal_id;
    delete from calibration_result where id = cr.cal_id;
  end loop;

  -- rebuild sensor results similar to create_full_certificate
  for r in
    select jsonb_array_elements(coalesce(payload->'instrument_sensor_results', '[]'::jsonb)) as item
  loop
    -- optional sensor create or reuse
    declare v_sensor_id bigint;
    begin
      v_sensor_id := null;
      if (r.item->>'sensor_mode') = 'create' then
        insert into sensor (
          manufacturer, type, serial_number, range_capacity, range_capacity_unit,
          graduating, graduating_unit, funnel_diameter, funnel_diameter_unit,
          volume_per_tip, volume_per_tip_unit, funnel_area, funnel_area_unit, name
        ) values (
          nullif(r.item->'sensor_new'->>'manufacturer', '')::text,
          nullif(r.item->'sensor_new'->>'type', '')::text,
          nullif(r.item->'sensor_new'->>'serial_number', '')::text,
          nullif(r.item->'sensor_new'->>'range_capacity', '')::text,
          nullif(r.item->'sensor_new'->>'range_capacity_unit', '')::text,
          nullif(r.item->'sensor_new'->>'graduating', '')::text,
          nullif(r.item->'sensor_new'->>'graduating_unit', '')::text,
          nullif(r.item->'sensor_new'->>'funnel_diameter', '')::double precision,
          nullif(r.item->'sensor_new'->>'funnel_diameter_unit', '')::text,
          nullif(r.item->'sensor_new'->>'volume_per_tip', '')::text,
          nullif(r.item->'sensor_new'->>'volume_per_tip_unit', '')::text,
          nullif(r.item->'sensor_new'->>'funnel_area', '')::double precision,
          nullif(r.item->'sensor_new'->>'funnel_area_unit', '')::text,
          r.item->'sensor_new'->>'name'
        ) returning id into v_sensor_id;
      else
        v_sensor_id := nullif(r.item->>'sensor_id', '')::bigint;
      end if;

      -- note optional
      n_id := null;
      if (r.item ? 'calibration_result') and (r.item->'calibration_result' ? 'note') then
        insert into notes (traceable_to_si_through, reference_document, calibration_methode, others)
        values (
          nullif(r.item->'calibration_result'->'note'->>'traceable_to_si_through', '')::text,
          nullif(r.item->'calibration_result'->'note'->>'reference_document', '')::text,
          nullif(r.item->'calibration_result'->'note'->>'calibration_methode', '')::text,
          nullif(r.item->'calibration_result'->'note'->>'others', '')::text
        ) returning id into n_id;

        if (r.item->'calibration_result'->'note' ? 'instrumen_standard') then
          for sr in
            select jsonb_array_elements(r.item->'calibration_result'->'note'->'instrumen_standard') as it
          loop
            v_std_sensor_id := null;
            if (sr.it ? 'sensor_new') then
              insert into sensor (
                manufacturer, type, serial_number, range_capacity, range_capacity_unit,
                graduating, graduating_unit, funnel_diameter, funnel_diameter_unit,
                volume_per_tip, volume_per_tip_unit, funnel_area, funnel_area_unit, name
              ) values (
                nullif(sr.it->'sensor_new'->>'manufacturer', '')::text,
                nullif(sr.it->'sensor_new'->>'type', '')::text,
                nullif(sr.it->'sensor_new'->>'serial_number', '')::text,
                nullif(sr.it->'sensor_new'->>'range_capacity', '')::text,
                nullif(sr.it->'sensor_new'->>'range_capacity_unit', '')::text,
                nullif(sr.it->'sensor_new'->>'graduating', '')::text,
                nullif(sr.it->'sensor_new'->>'graduating_unit', '')::text,
                nullif(sr.it->'sensor_new'->>'funnel_diameter', '')::double precision,
                nullif(sr.it->'sensor_new'->>'funnel_diameter_unit', '')::text,
                nullif(sr.it->'sensor_new'->>'volume_per_tip', '')::text,
                nullif(sr.it->'sensor_new'->>'volume_per_tip_unit', '')::text,
                nullif(sr.it->'sensor_new'->>'funnel_area', '')::double precision,
                nullif(sr.it->'sensor_new'->>'funnel_area_unit', '')::text,
                sr.it->'sensor_new'->>'name'
              ) returning id into v_std_sensor_id;
            else
              v_std_sensor_id := nullif(sr.it->>'sensor_id', '')::bigint;
            end if;
            if v_std_sensor_id is not null then
              insert into notes_instrumen_standard (notes, instrumen_standard)
              values (n_id, v_std_sensor_id);
            end if;
          end loop;
        end if;
      end if;

      -- calibration_result
      insert into calibration_result (
        calibration_date_start, calibration_date_end, calibration_place, environment, table_result, sensor, note
      ) values (
        (r.item->'calibration_result'->>'calibration_date_start')::date,
        (r.item->'calibration_result'->>'calibration_date_end')::date,
        r.item->'calibration_result'->>'calibration_place',
        r.item->'calibration_result'->'environment',
        r.item->'calibration_result'->'table_result',
        v_sensor_id,
        n_id
      ) returning id into cr;

      insert into instrument_sensor (instrument, sensor_cal_result)
      values (v_instr_id, cr.id);
    end;
  end loop;
end;
$function$

CREATE OR REPLACE FUNCTION public.delete_full_certificate(cert_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_instr_id bigint;
  cr record;
begin
  select instrument into v_instr_id from certificate where id = cert_id;
  if v_instr_id is null then
    -- no instrument, just delete cert
    delete from certificate where id = cert_id;
    return;
  end if;

  -- For each calibration result linked to this instrument, delete notes and links
  for cr in
    select c.id as cal_id, c.note as note_id
    from instrument_sensor isr
    join calibration_result c on c.id = isr.sensor_cal_result
    where isr.instrument = v_instr_id
  loop
    if cr.note_id is not null then
      delete from notes_instrumen_standard where notes = cr.note_id;
      delete from notes where id = cr.note_id;
    end if;
    delete from instrument_sensor where instrument = v_instr_id and sensor_cal_result = cr.cal_id;
    delete from calibration_result where id = cr.cal_id;
  end loop;

  -- Delete certificate and instrument
  delete from certificate where id = cert_id;
  delete from instrument where id = v_instr_id;
end;
$function$


CREATE OR REPLACE FUNCTION public.create_full_certificate(payload jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
v_certificate_id bigint;
v_instrument_id bigint;
v_note_id bigint;
v_cal_id bigint;
r record;
v_sensor_id bigint;
begin
insert into instrument (manufacturer, type, serial_number, others, name)
values (
    payload->'instrument'->>'manufacturer',
    nullif(payload->'instrument'->>'type', '')::text,
    nullif(payload->'instrument'->>'serial_number', '')::text,
    nullif(payload->'instrument'->>'others', '')::text,
    payload->'instrument'->>'name'
) returning id into v_instrument_id;

insert into certificate (no_certificate, no_order, no_identification, "authorization", issue_date, station, instrument)
values (
    payload->>'no_certificate',
    payload->>'no_order',
    payload->>'no_identification',
    nullif((payload->>'authorization')::text, '')::bigint,
    (payload->>'issue_date')::date,
    nullif((payload->>'station')::text, '')::bigint,
    v_instrument_id
) returning id into v_certificate_id;

for r in
    select jsonb_array_elements(coalesce(payload->'instrument_sensor_results', '[]'::jsonb)) as item
loop
    v_sensor_id := null;

    if (r.item->>'sensor_mode') = 'create' then
      insert into sensor (
        manufacturer, type, serial_number, range_capacity, range_capacity_unit,
        graduating, graduating_unit, funnel_diameter, funnel_diameter_unit,
        volume_per_tip, volume_per_tip_unit, funnel_area, funnel_area_unit, name
      ) values (
        nullif(r.item->'sensor_new'->>'manufacturer', '')::text,
        nullif(r.item->'sensor_new'->>'type', '')::text,
        nullif(r.item->'sensor_new'->>'serial_number', '')::text,
        nullif(r.item->'sensor_new'->>'range_capacity', '')::text,
        nullif(r.item->'sensor_new'->>'range_capacity_unit', '')::text,
        nullif(r.item->'sensor_new'->>'graduating', '')::text,
        nullif(r.item->'sensor_new'->>'graduating_unit', '')::text,
        nullif(r.item->'sensor_new'->>'funnel_diameter', '')::double precision,
        nullif(r.item->'sensor_new'->>'funnel_diameter_unit', '')::text,
        nullif(r.item->'sensor_new'->>'volume_per_tip', '')::text,
        nullif(r.item->'sensor_new'->>'volume_per_tip_unit', '')::text,
        nullif(r.item->'sensor_new'->>'funnel_area', '')::double precision,
        nullif(r.item->'sensor_new'->>'funnel_area_unit', '')::text,
        r.item->'sensor_new'->>'name'
      ) returning id into v_sensor_id;
    else
      v_sensor_id := nullif(r.item->>'sensor_id', '')::bigint;
    end if;

    v_note_id := null;
    if (r.item ? 'calibration_result') and (r.item->'calibration_result' ? 'note') then
      insert into notes (traceable_to_si_through, reference_document, calibration_methode, others)
      values (
        nullif(r.item->'calibration_result'->'note'->>'traceable_to_si_through', '')::text,
        nullif(r.item->'calibration_result'->'note'->>'reference_document', '')::text,
        nullif(r.item->'calibration_result'->'note'->>'calibration_methode', '')::text,
        nullif(r.item->'calibration_result'->'note'->>'others', '')::text
      ) returning id into v_note_id;

      if (r.item->'calibration_result'->'note' ? 'instrumen_standard') then
        insert into notes_instrumen_standard (notes, instrumen_standard)
        select v_note_id, (j->>'sensor_id')::bigint
        from jsonb_array_elements(r.item->'calibration_result'->'note'->'instrumen_standard') as j;
      end if;
    end if;

    insert into calibration_result (
      calibration_date_start, calibration_date_end, calibration_place, environment, table_result, sensor, note
    ) values (
      (r.item->'calibration_result'->>'calibration_date_start')::date,
      (r.item->'calibration_result'->>'calibration_date_end')::date,
      r.item->'calibration_result'->>'calibration_place',
      r.item->'calibration_result'->'environment',
      r.item->'calibration_result'->'table_result',
      coalesce(v_sensor_id, nullif(r.item->'calibration_result'->>'sensor', '')::bigint),
      v_note_id
    ) returning id into v_cal_id;

    insert into instrument_sensor (instrument, sensor_cal_result)
    values (v_instrument_id, v_cal_id);
end loop;

return v_certificate_id;
end;
$function$
