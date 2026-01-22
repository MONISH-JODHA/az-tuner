# Getting Started with CloudKeeper Tuner

## Prerequisites

- Python 3.10+
- Node.js 16+
- Azure Functions Core Tools
- (Optional) Azure CLI for real cloud data

## Running Locally

### Backend (Azure Function)

```bash
cd az-tuner/src/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
func start
```

Backend will run on `http://localhost:7071`

### Frontend (Next.js)

```bash
cd az-tuner/src/frontend
npm install  # if not already done
npm run dev
```

Frontend will run on `http://localhost:3000`

## Viewing the Application

- **Home Page**: http://localhost:3000
- **Features**: http://localhost:3000/features
- **Pricing**: http://localhost:3000/pricing
- **Dashboard**: http://localhost:3000/dashboard

## Connecting to Azure (Optional)

### Install Azure CLI

```bash
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
```

### Authenticate

```bash
az login
```

### Verify Subscription

```bash
az account show
az account list  # if you have multiple subscriptions
az account set --subscription "YOUR_SUBSCRIPTION_ID"  # to switch
```

Once authenticated, restart the backend and click "Refresh Scan" in the dashboard to see your real Azure resources!

## Mock Data

The application includes mock data by default, so you can explore the UI without connecting to Azure.
