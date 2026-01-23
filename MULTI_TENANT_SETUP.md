# Multi-Tenant Setup Guide

## Phase 1: Database & Authentication (COMPLETED)

### Files Created

#### Database

- `/database/schema.sql` - PostgreSQL schema with multi-tenant tables
- `/src/frontend/prisma/schema.prisma` - Prisma ORM schema

#### Authentication

- `/src/frontend/lib/auth.ts` - NextAuth.js configuration
- `/src/frontend/lib/prisma.ts` - Prisma client singleton
- `/src/frontend/app/api/auth/[...nextauth]/route.ts` - NextAuth API route
- `/src/frontend/app/auth/signin/page.tsx` - Sign-in page with OAuth
- `/src/frontend/app/components/AuthProvider.tsx` - Session provider wrapper
- `/src/frontend/app/components/Navbar.tsx` - Updated with auth UI
- `/src/frontend/app/layout.tsx` - Updated with AuthProvider

#### Configuration

- `/src/frontend/.env.example` - Environment variables template

---

## Setup Instructions

### 1. Install PostgreSQL

```bash
# macOS
brew install postgresql@14
brew services start postgresql@14

# Ubuntu/Debian
sudo apt-get install postgresql-14
sudo systemctl start postgresql

# Create database
createdb cloudkeeper
```

### 2. Configure Environment Variables

```bash
cd az-tuner/src/frontend
cp .env.example .env.local

# Edit .env.local with your credentials:
# - DATABASE_URL
# - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)
# - OAuth credentials (Azure AD, Google)
```

### 3. Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma db push

# (Optional) Seed with test data
npx prisma db seed
```

### 4. Set Up OAuth Providers

#### Azure AD

1. Go to Azure Portal > Azure Active Directory > App Registrations
2. Click "New registration"
3. Name: "CloudKeeper Tuner"
4. Redirect URI: `http://localhost:3000/api/auth/callback/azure-ad`
5. Copy Client ID and create Client Secret
6. Add to `.env.local`

#### Google OAuth

1. Go to Google Cloud Console
2. Create OAuth 2.0 Client ID
3. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy credentials to `.env.local`

### 5. Test Authentication

```bash
npm run dev
```

Visit: http://localhost:3000/auth/signin

---

## Next Steps

### Phase 2: Multi-Subscription Backend

- [ ] Create subscription management API endpoints
- [ ] Implement Service Principal authentication
- [ ] Build multi-subscription scanning logic
- [ ] Add subscription health monitoring

### Phase 3: Subscription Onboarding UI

- [ ] Build subscription connection wizard
- [ ] Create subscription management page
- [ ] Add subscription health dashboard

---

## Database Schema Overview

### Core Tables

- `users` - User accounts with roles (admin/user/viewer)
- `subscriptions` - Azure subscriptions with Service Principal credentials
- `subscription_access` - User access control to subscriptions
- `recommendations` - Historical recommendations with status tracking
- `audit_logs` - Security and compliance audit trail
- `scan_history` - Subscription scan tracking

### Security Features

- Row-Level Security (RLS) for data isolation
- Encrypted credentials via Azure Key Vault references
- Audit logging for all actions
- Session-based authentication

---

## Testing

### Create Test Users

```sql
INSERT INTO users (email, name, role) VALUES
  ('admin@test.com', 'Test Admin', 'admin'),
  ('user@test.com', 'Test User', 'user');
```

### Test Access Control

1. Sign in as admin@test.com
2. Should see all subscriptions
3. Sign in as user@test.com
4. Should only see owned subscriptions

---

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
pg_isready

# Test connection
psql -d cloudkeeper -U your_username
```

### Prisma Client Errors

```bash
# Regenerate client
npx prisma generate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Auth Errors

- Check NEXTAUTH_URL matches your domain
- Verify OAuth redirect URIs are correct
- Ensure NEXTAUTH_SECRET is set

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│           Frontend (Next.js + NextAuth)         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │Dashboard │  │   Admin  │  │   Auth   │     │
│  └──────────┘  └──────────┘  └──────────┘     │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────┐
│         Database (PostgreSQL + Prisma)          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │  Users   │  │Subscrip. │  │  Recomm. │     │
│  └──────────┘  └──────────┘  └──────────┘     │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────┐
│      Backend (Azure Functions + Python)         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Scanning │  │ Analysis │  │Azure Auth│     │
│  └──────────┘  └──────────┘  └──────────┘     │
└─────────────────────────────────────────────────┘
```
