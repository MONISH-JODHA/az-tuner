from azure.identity import DefaultAzureCredential, ManagedIdentityCredential
from azure.mgmt.resourcegraph import ResourceGraphClient
from azure.mgmt.resourcegraph.models import QueryRequest
import os
import logging

class ResourceDiscovery:
    def __init__(self):
        # Use Managed Identity if available (Client ID via env), else Default (CLI)
        client_id = os.environ.get('AZURE_CLIENT_ID')
        if client_id:
            self.credential = ManagedIdentityCredential(client_id=client_id)
        else:
            self.credential = DefaultAzureCredential()
            
        self.arg_client = ResourceGraphClient(self.credential)

    def scan_subscription(self):
        """
        Runs ARG queries to fetch resources.
        """
        resources = []
        
        # Query for VMs
        vm_query = """
        Resources
        | where type == 'microsoft.compute/virtualmachines'
        | extend powerState = tostring(properties.extended.instanceView.powerState.code)
        | project id, name, type, location, tags, powerState, vmSize=properties.hardwareProfile.vmSize
        """
        resources.extend(self._run_query(vm_query, "VM"))

        # Query for Disks
        disk_query = """
        Resources
        | where type == 'microsoft.compute/disks'
        | extend diskState = tostring(properties.diskState)
        | extend diskSizeGB = toint(properties.diskSizeGB)
        | project id, name, type, location, tags, diskState, diskSizeGB, managedBy
        """
        resources.extend(self._run_query(disk_query, "Disk"))
        
        # Query for SQL Databases
        sql_query = """
        Resources
        | where type == 'microsoft.sql/servers/databases'
        | project id, name, type, location, tags, sku=sku.name, capacity=sku.capacity
        """
        resources.extend(self._run_query(sql_query, "SQL"))
        
        return resources

    def _run_query(self, query, resource_type):
        try:
            request = QueryRequest(query=query)
            # In a real app we need to handle subscriptions. 
            # RequestOptions can be set, but by default it queries subs the cred has access to.
            response = self.arg_client.resources(request)
            
            results = []
            for row in response.data:
                # Convert to dict if strictly needed, but usually it's a list of dicts or objects
                # row is usually a dict
                row['resource_type_label'] = resource_type
                results.append(row)
            return results
        except Exception as e:
            logging.error(f"Error querying {resource_type}: {e}")
            return []
