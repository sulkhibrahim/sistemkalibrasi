// Minimal hand-written table types (can be replaced by generated types)

export type Certificate = {
  id: number
  created_at: string
  updated_at: string
  no_certificate: string
  no_order: string
  no_identification: string
  authorization: number | null
  issue_date: string
  station: number | null
  instrument: number | null
}

export type Instrument = {
  id: number
  created_at: string
  manufacturer: string
  type: string | null
  serial_number: string | null
  others: string | null
  name: string // FK to instrument_names.name
}

export type Sensor = {
  id: number
  created_at: string
  manufacturer: string | null
  type: string | null
  serial_number: string | null
  range_capacity: string | null
  range_capacity_unit: string | null
  graduating: string | null
  graduating_unit: string | null
  funnel_diameter: number | null
  funnel_diameter_unit: string | null
  volume_per_tip: string | null
  volume_per_tip_unit: string | null
  funnel_area: number | null
  funnel_area_unit: string | null
  name: string // FK to sensor_names.name
}

export type Station = {
  id: number
  created_at: string
  station_id: string | null
  name: string
  address: string
  latitude: number | null
  longitude: number | null
  elevation: number | null
  time_zone: string | null
  region: string | null
  province: string | null
  regency: string | null
  station_master: number | null // FK to personel.id
}

export type Personel = {
  id: number
  created_at: string
  name: string
  nip: string | null
  position: string | null
  phone: string | null
  email: string | null
}

