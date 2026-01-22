param location string
param prefix string

var roleAssignments = [
  'acdd72a7-3385-48ef-bd42-f606fba81ae7' // Reader
  '4378cce3-1d60-48a4-a691-e0f16f1d3ebc' // Monitoring Reader
  '00000000-0000-0000-0000-000000000000' // Resource Graph Reader (Wait, Resource Graph doesn't have a specific separate reader role usually, "Reader" covers it. But let's check if we need implicit specific ones. Actually Reader is usually enough for ARG. Let's keep Reader and Monitoring Reader.)
]

// Resource Graph Reader is not a standard built-in role distinct from Reader for most cases, but 'Reader' (acdd72a7...) allows reading resources which ARG uses.
// However, let's add specific ones if needed. For now Reader covers most.

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2018-11-30' = {
  name: '${prefix}-identity'
  location: location
}

// Assign roles at Subscription scope (since this module is called from a sub-scoped main, but the module itself is usually RG scoped. Wait.
// If we want the identity to read the WHOLE subscription, the assignment must be at Subscription Scope.
// But Bicep modules deployed to RG cannot easily create Subscription level resources unless scope is set.
// A common pattern: Deploy the identity in RG, but do the role assignment at subscription scope.

// Output the Principal ID to be used for assignment
output identityPrincipalId string = identity.properties.principalId
output identityId string = identity.id
output identityClientId string = identity.properties.clientId
