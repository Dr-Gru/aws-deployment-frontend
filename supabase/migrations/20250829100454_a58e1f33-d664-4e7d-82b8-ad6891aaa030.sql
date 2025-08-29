-- Fix appointment_date constraint issue by making it nullable initially
ALTER TABLE service_appointments ALTER COLUMN appointment_date DROP NOT NULL;

-- Add a default value fallback for appointment_date
ALTER TABLE service_appointments ALTER COLUMN appointment_date SET DEFAULT now();

-- Update any existing NULL appointment_date records
UPDATE service_appointments 
SET appointment_date = created_at 
WHERE appointment_date IS NULL;

-- Add constraint back after fixing existing data
ALTER TABLE service_appointments ALTER COLUMN appointment_date SET NOT NULL;