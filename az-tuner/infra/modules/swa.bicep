param location string
param prefix string

resource swa 'Microsoft.Web/staticSites@2021-02-01' = {
  name: '${prefix}-swa'
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    // We will configure the repository connection later or via CI/CD
    allowConfigFileUpdates: true
  }
}

output swaName string = swa.name
