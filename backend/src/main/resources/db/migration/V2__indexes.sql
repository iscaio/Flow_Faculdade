CREATE INDEX idx_contract_user_status_end ON contracts (user_id, status, end_date);
CREATE INDEX idx_client_user_active ON clients (user_id, active);
