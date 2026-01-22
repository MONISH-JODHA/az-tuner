# CloudKeeper Tuner - Azure Cloud Optimization Platform

<div align="center">

![CloudKeeper Tuner](https://img.shields.io/badge/CloudKeeper-Tuner-blue?style=for-the-badge)
![Azure](https://img.shields.io/badge/Azure-Cloud-0078D4?style=for-the-badge&logo=microsoft-azure)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![Python](https://img.shields.io/badge/Python-3.10-blue?style=for-the-badge&logo=python)

**Reduce your Azure cloud costs by up to 60% with AI-powered recommendations**

[Features](#features) • [Getting Started](#getting-started) • [Deployment](#deployment) • [API](#api)

</div>

## 🚀 Features

### 💰 Cost Optimization

- **Real-time Analysis**: Continuous monitoring of your Azure resources
- **AI-Powered Recommendations**: Machine learning-based optimization suggestions
- **Instant Savings**: Identify idle VMs, unattached disks, and oversized resources
- **Cost Trending**: Visualize spending patterns and forecast future costs

### 📊 Data Visualization

- **Interactive Dashboards**: Beautiful charts and graphs
- **Export Capabilities**: Download recommendations as CSV/Excel
- **Advanced Filtering**: Search, sort, and filter by risk level
- **Trend Analytics**: Track cost savings over time

### 🔒 Enterprise Security

- **SOC 2 Certified**: Enterprise-grade compliance
- **Read-Only Access**: Never modifies your infrastructure
- **Azure Managed Identity**: Secure, passwordless authentication
- **Audit Logs**: Complete visibility into all actions

### 🎨 Modern UI/UX

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Easy on the eyes (coming soon)
- **Real-time Updates**: Live data refreshing
- **Loading States**: Smooth skeleton screens

## 📋 Prerequisites

- **Azure Subscription** (for cloud data)
- **Python 3.10+**
- **Node.js 16+**
- **Azure Functions Core Tools**
- **Azure CLI** (optional, for authentication)

## 🏃 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/MONISH-JODHA/az-tuner.git
cd az-tuner
```

### 2. Backend Setup

```bash
cd az-tuner/src/backend
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
func start
```

Backend runs on `http://localhost:7071`

### 3. Frontend Setup

```bash
cd az-tuner/src/frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

### 4. (Optional) Connect to Azure

```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Login
az login

# Verify subscription
az account show
```

## 🌐 Application Structure

```
az-tuner/
├── infra/                    # Bicep infrastructure templates
│   ├── main.bicep           # Main orchestrator
│   └── modules/             # Modular resources
├── src/
│   ├── backend/             # Azure Functions (Python)
│   │   ├── function_app.py  # HTTP & Timer triggers
│   │   ├── core/            # Business logic
│   │   │   ├── discovery.py # Resource Graph queries
│   │   │   ├── metrics.py   # Azure Monitor integration
│   │   │   ├── rules.py     # Recommendation engine
│   │   │   └── cost.py      # Cost estimation
│   │   └── requirements.txt
│   └── frontend/            # Next.js (TypeScript)
│       ├── app/
│       │   ├── page.tsx     # Home/Marketing
│       │   ├── features/    # Features page
│       │   ├── pricing/     # Pricing page
│       │   └── dashboard/   # Main dashboard
│       └── components/      # Reusable components
└── README.md
```

## 🚢 Deployment

### Deploy to Azure (One-Click)

```bash
cd infra
az login
az deployment sub create \
  --location eastus \
  --template-file main.bicep \
  --parameters prefix=myaztuner
```

This creates:

- Azure Function App (Backend)
- Static Web App (Frontend)
- Managed Identity with proper permissions
- Application Insights for monitoring

### Docker Deployment (Coming Soon)

```bash
docker-compose up -d
```

## 📖 API Documentation

### Endpoints

#### `GET /api/recommendations`

Returns all optimization recommendations for your subscription.

**Response:**

```json
[
  {
    "resourceId": "/subscriptions/.../vm-01",
    "resourceName": "vm-legacy-01",
    "resourceType": "Virtual Machine",
    "recommendation": "Resize or Shutdown",
    "description": "CPU < 5% for 7 days",
    "risk": "Medium",
    "estimatedMonthlySavings": 70.0
  }
]
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Azure Functions](https://azure.microsoft.com/en-us/services/functions/)
- UI components from [Lucide Icons](https://lucide.dev/)
- Charts by [Recharts](https://recharts.org/)

---

<div align="center">
Made with ❤️ by Monish Jodha
</div>
