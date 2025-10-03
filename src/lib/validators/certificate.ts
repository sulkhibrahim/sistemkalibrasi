import { z } from 'zod'

export const InstrumentSchema = z.object({
  manufacturer: z.string().min(1, 'Wajib'),
  type: z.string().optional().nullable(),
  serial_number: z.string().optional().nullable(),
  others: z.string().optional().nullable(),
  name: z.string().min(1, 'Pilih nama instrumen'),
})

export const CalibrationResultSchema = z.object({
  calibration_date_start: z.string().min(1),
  calibration_date_end: z.string().min(1),
  calibration_place: z.string().min(1),
  environment: z.any().optional(),
  table_result: z.any().optional(),
  note: z
    .object({
      traceable_to_si_through: z.string().optional().nullable(),
      reference_document: z.string().optional().nullable(),
      calibration_methode: z.string().optional().nullable(),
      others: z.string().optional().nullable(),
      instrumen_standard: z
        .array(
          z.union([
            z.object({ sensor_id: z.number().int() }),
            z.object({
              sensor_mode: z.literal('create'),
              sensor_new: z.object({
                manufacturer: z.string().optional().nullable(),
                type: z.string().optional().nullable(),
                serial_number: z.string().optional().nullable(),
                range_capacity: z.string().optional().nullable(),
                range_capacity_unit: z.string().optional().nullable(),
                graduating: z.string().optional().nullable(),
                graduating_unit: z.string().optional().nullable(),
                funnel_diameter: z.number().optional().nullable(),
                funnel_diameter_unit: z.string().optional().nullable(),
                volume_per_tip: z.string().optional().nullable(),
                volume_per_tip_unit: z.string().optional().nullable(),
                funnel_area: z.number().optional().nullable(),
                funnel_area_unit: z.string().optional().nullable(),
                name: z.string().min(1),
              }),
            }),
          ]),
        )
        .optional()
        .default([]),
    })
    .optional(),
  sensor: z.number().int().optional(),
})

export const CertificateSchema = z.object({
  no_certificate: z.string().min(1),
  no_order: z.string().min(1),
  no_identification: z.string().min(1),
  authorization: z.number().int().optional(),
  issue_date: z.string().min(1),
  station: z.number().int().optional(),
  instrument: InstrumentSchema,
  instrument_sensor_results: z
    .array(
      z.object({
        sensor_mode: z.enum(['pick', 'create']).default('pick'),
        sensor_id: z.number().int().optional(),
        sensor_new: z
          .object({
            manufacturer: z.string().optional().nullable(),
            type: z.string().optional().nullable(),
            serial_number: z.string().optional().nullable(),
            range_capacity: z.string().optional().nullable(),
            range_capacity_unit: z.string().optional().nullable(),
            graduating: z.string().optional().nullable(),
            graduating_unit: z.string().optional().nullable(),
            funnel_diameter: z.number().optional().nullable(),
            funnel_diameter_unit: z.string().optional().nullable(),
            volume_per_tip: z.string().optional().nullable(),
            volume_per_tip_unit: z.string().optional().nullable(),
            funnel_area: z.number().optional().nullable(),
            funnel_area_unit: z.string().optional().nullable(),
            name: z.string().min(1),
          })
          .optional(),
        calibration_result: CalibrationResultSchema,
      }),
    )
    .default([]),
})

export type CertificateInput = z.infer<typeof CertificateSchema>

