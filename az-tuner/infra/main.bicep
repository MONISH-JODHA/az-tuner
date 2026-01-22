targetScope = 'subscription'

@description('The location for all resources')
param location string = 'eastus'

@description('Prefix for resource names')
param prefix string = 'aztuner'

resource rg 'Microsoft.Resources/resourceGroups@2021-04-01' = {
  name: '${prefix}-rg'
  location: location
}

module identity 'modules/identity.bicep' = {
  scope: rg
  name: 'identityDeploy'
  params: {
    location: location
    prefix: prefix
  }
}

module logging 'modules/logging.bicep' = {
  scope: rg
  name: 'loggingDeploy'
  params: {
    location: location
    prefix: prefix
  }
}

module function 'modules/function.bicep' = {
  scope: rg
  name: 'functionDeploy'
  params: {
    location: location
    prefix: prefix
    identityId: identity.outputs.identityId
    identityClientId: identity.outputs.identityClientId
    logAnalyticsWorkspaceId: logging.outputs.logAnalyticsWorkspaceId
    appInsightsInstrumentationKey: logging.outputs.appInsightsInstrumentationKey
  }
}

module swa 'modules/swa.bicep' = {
  scope: rg
  name: 'swaDeploy'
  params: {
    location: location
    prefix: prefix
  }
}

output functionAppName string = function.outputs.functionAppName
output swaName string = swa.outputs.swaName
