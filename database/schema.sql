-- CloudKeeper Tuner Multi-Tenant Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'viewer')),
    email_verified BOOLEAN DEFAULT FALSE,
    image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Azure Subscriptions
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id VARCHAR(255) UNIQUE NOT NULL,
    subscription_name VARCHAR(255),
    tenant_id VARCHAR(255) NOT NULL,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Service Principal credentials (encrypted/Key Vault reference)
    client_id VARCHAR(255),
    client_secret_keyvault_ref VARCHAR(500),
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'error', 'inactive')),
    last_sync TIMESTAMP,
    error_message TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User-Subscription Access Control
CREATE TABLE subscription_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'viewer' CHECK (role IN ('owner', 'admin', 'viewer')),
    granted_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, subscription_id)
);

-- Recommendations (historical tracking)
CREATE TABLE recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    
    -- Resource details
    resource_id VARCHAR(500) NOT NULL,
    resource_name VARCHAR(255),
    resource_type VARCHAR(100),
    resource_group VARCHAR(255),
    region VARCHAR(100),
    
    -- Recommendation details
    recommendation VARCHAR(500),
    description TEXT,
    category VARCHAR(100), -- cost, performance, security, reliability
    risk VARCHAR(50) CHECK (risk IN ('High', 'Medium', 'Low')),
    
    -- Savings estimate
    estimated_monthly_savings DECIMAL(10,2),
    estimated_annual_savings DECIMAL(10,2),
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'applied', 'dismissed', 'expired')),
    applied_at TIMESTAMP,
    dismissed_at TIMESTAMP,
    dismissed_by UUID REFERENCES users(id),
    dismissal_reason TEXT,
    
    -- Scan metadata
    scan_id UUID,
    scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    
    -- Action details
    action VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100),
    resource_id VARCHAR(500),
    
    -- Request details
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    -- Status
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scan History
CREATE TABLE scan_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    
    -- Scan metrics
    resources_scanned INTEGER DEFAULT 0,
    recommendations_found INTEGER DEFAULT 0,
    total_potential_savings DECIMAL(10,2),
    
    -- Scan status
    status VARCHAR(50) DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    duration_seconds INTEGER,
    error_message TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_subscriptions_owner ON subscriptions(owner_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscription_access_user ON subscription_access(user_id);
CREATE INDEX idx_subscription_access_subscription ON subscription_access(subscription_id);
CREATE INDEX idx_recommendations_subscription ON recommendations(subscription_id);
CREATE INDEX idx_recommendations_status ON recommendations(status);
CREATE INDEX idx_recommendations_scan_date ON recommendations(scan_date);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_scan_history_subscription ON scan_history(subscription_id);

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recommendations_updated_at BEFORE UPDATE ON recommendations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) for data isolation
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see recommendations for their subscriptions
CREATE POLICY user_recommendations_policy ON recommendations
    FOR SELECT
    USING (
        subscription_id IN (
            SELECT subscription_id 
            FROM subscription_access 
            WHERE user_id = current_setting('app.current_user_id')::UUID
        )
    );

-- Policy: Admins can see all recommendations
CREATE POLICY admin_recommendations_policy ON recommendations
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = current_setting('app.current_user_id')::UUID 
            AND role = 'admin'
        )
    );

-- Insert sample data (for development)
INSERT INTO users (email, name, role) VALUES
    ('admin@cloudkeeper.com', 'Admin User', 'admin'),
    ('user1@company.com', 'John Doe', 'user'),
    ('user2@company.com', 'Jane Smith', 'user');

COMMENT ON TABLE users IS 'User accounts with authentication and role information';
COMMENT ON TABLE subscriptions IS 'Azure subscriptions connected to the platform';
COMMENT ON TABLE subscription_access IS 'User access control for subscriptions';
COMMENT ON TABLE recommendations IS 'Cloud optimization recommendations with historical tracking';
COMMENT ON TABLE audit_logs IS 'Security and compliance audit trail';
COMMENT ON TABLE scan_history IS 'Tracking of subscription scans and their results';
