-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.calibration_result (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  calibration_date_start date NOT NULL,
  calibration_date_end date NOT NULL,
  calibration_place character varying NOT NULL,
  environment json,
  table_result json,
  sensor bigint,
  note bigint,
  CONSTRAINT calibration_result_pkey PRIMARY KEY (id),
  CONSTRAINT calibration_result_note_fkey FOREIGN KEY (note) REFERENCES public.notes(id),
  CONSTRAINT calibration_result_sensor_fkey FOREIGN KEY (sensor) REFERENCES public.sensor(id)
);
CREATE TABLE public.certificate (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  no_certificate character varying NOT NULL,
  no_order character varying NOT NULL,
  no_identification character varying NOT NULL,
  authorization bigint,
  issue_date date NOT NULL,
  station bigint,
  instrument bigint,
  CONSTRAINT certificate_pkey PRIMARY KEY (id),
  CONSTRAINT certificate_authorization_fkey FOREIGN KEY (authorization) REFERENCES public.personel(id),
  CONSTRAINT certificate_instrument_fkey FOREIGN KEY (instrument) REFERENCES public.instrument(id),
  CONSTRAINT certificate_station_fkey FOREIGN KEY (station) REFERENCES public.station(id)
);
CREATE TABLE public.instrument (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  manufacturer character varying NOT NULL,
  type character varying,
  serial_number character varying,
  others text,
  name character varying,
  CONSTRAINT instrument_pkey PRIMARY KEY (id),
  CONSTRAINT instrument_name_fkey FOREIGN KEY (name) REFERENCES public.instrument_names(name)
);
CREATE TABLE public.instrument_names (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name character varying NOT NULL UNIQUE,
  CONSTRAINT instrument_names_pkey PRIMARY KEY (id)
);
CREATE TABLE public.instrument_sensor (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  instrument bigint,
  sensor_cal_result bigint,
  CONSTRAINT instrument_sensor_pkey PRIMARY KEY (id),
  CONSTRAINT instrument_sensor_sensor_cal_result_fkey FOREIGN KEY (sensor_cal_result) REFERENCES public.calibration_result(id),
  CONSTRAINT instrument_sensor_instrument_fkey FOREIGN KEY (instrument) REFERENCES public.instrument(id)
);
CREATE TABLE public.notes (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  traceable_to_si_through character varying,
  reference_document character varying,
  calibration_methode character varying,
  others text,
  CONSTRAINT notes_pkey PRIMARY KEY (id)
);
CREATE TABLE public.notes_instrumen_standard (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  notes bigint,
  instrumen_standard bigint,
  CONSTRAINT notes_instrumen_standard_pkey PRIMARY KEY (id),
  CONSTRAINT notes_instrumen_standard_notes_fkey FOREIGN KEY (notes) REFERENCES public.notes(id),
  CONSTRAINT notes_instrumen_standard_instrumen_standard_fkey FOREIGN KEY (instrumen_standard) REFERENCES public.sensor(id)
);
CREATE TABLE public.personel (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name character varying NOT NULL,
  nip character varying,
  position character varying,
  phone character varying,
  email character varying,
  CONSTRAINT personel_pkey PRIMARY KEY (id)
);
CREATE TABLE public.sensor (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  manufacturer character varying,
  type character varying,
  serial_number character varying,
  range_capacity character varying,
  range_capacity_unit character varying,
  graduating character varying,
  graduating_unit character varying,
  funnel_diameter double precision,
  funnel_diameter_unit character varying,
  volume_per_tip character varying,
  volume_per_tip_unit character varying,
  funnel_area double precision,
  funnel_area_unit character varying,
  name character varying,
  CONSTRAINT sensor_pkey PRIMARY KEY (id),
  CONSTRAINT sensor_name_fkey FOREIGN KEY (name) REFERENCES public.sensor_names(name)
);
CREATE TABLE public.sensor_names (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name character varying NOT NULL UNIQUE,
  CONSTRAINT sensor_names_pkey PRIMARY KEY (id)
);
CREATE TABLE public.station (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  station_id character varying,
  name character varying NOT NULL,
  address character varying NOT NULL,
  latitude double precision,
  longitude double precision,
  elevation double precision,
  time_zone character varying,
  region character varying,
  province character varying,
  regency character varying,
  station_master bigint,
  CONSTRAINT station_pkey PRIMARY KEY (id),
  CONSTRAINT station_station_master_fkey FOREIGN KEY (station_master) REFERENCES public.personel(id)
);
