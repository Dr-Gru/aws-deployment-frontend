-- Add RLS policies for the new tables
CREATE POLICY "Users can view their own payouts" ON payouts
  FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "System can manage payouts" ON payouts
  FOR ALL USING (true);

CREATE POLICY "Users can view their own ledger entries" ON financial_ledger
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can manage ledger entries" ON financial_ledger
  FOR ALL USING (true);

CREATE POLICY "Users can manage their own payout requests" ON payout_requests
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all payout requests" ON payout_requests
  FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users can manage their own notification preferences" ON notification_preferences
  FOR ALL USING (user_id = auth.uid());

-- Add missing columns to disputes table
ALTER TABLE disputes ADD COLUMN IF NOT EXISTS order_id UUID;
ALTER TABLE disputes ADD COLUMN IF NOT EXISTS appointment_id UUID;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_escrow_status ON orders(escrow_status);
CREATE INDEX IF NOT EXISTS idx_orders_auto_release ON orders(auto_release_at) WHERE escrow_status = 'completed_by_vendor';
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);
CREATE INDEX IF NOT EXISTS idx_payouts_release_at ON payouts(release_at);
CREATE INDEX IF NOT EXISTS idx_financial_ledger_user_id ON financial_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_ledger_created_at ON financial_ledger(created_at);

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = '';

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_payouts_updated_at ON payouts;
CREATE TRIGGER update_payouts_updated_at
  BEFORE UPDATE ON payouts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_payout_requests_updated_at ON payout_requests;
CREATE TRIGGER update_payout_requests_updated_at
  BEFORE UPDATE ON payout_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notification_preferences_updated_at ON notification_preferences;
CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();