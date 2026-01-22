from azure.identity import DefaultAzureCredential, ManagedIdentityCredential
from azure.monitor.query import MetricsQueryClient
from datetime import datetime, timedelta
import os
import logging

class MetricsAnalyzer:
    def __init__(self):
        client_id = os.environ.get('AZURE_CLIENT_ID')
        if client_id:
            self.credential = ManagedIdentityCredential(client_id=client_id)
        else:
            self.credential = DefaultAzureCredential()
        self.metrics_client = MetricsQueryClient(self.credential)

    def enrich_with_usage(self, resources):
        """
        Iterates through resources and fetches relevant metrics.
        """
        enriched = []
        for resource in resources:
            try:
                if resource['resource_type_label'] == 'VM':
                    self._get_vm_metrics(resource)
            except Exception as e:
                logging.warning(f"Could not fetch metrics for {resource.get('name')}: {e}")
                
            enriched.append(resource)
        return enriched

    def _get_vm_metrics(self, resource):
        # Only fetch if resource ID is present
        if not resource.get('id'):
            return

        try:
            # Example: Fetch Percentage CPU over last 7 days
            response = self.metrics_client.query_resource(
                resource_uri=resource['id'],
                metric_names=["Percentage CPU"],
                timespan=timedelta(days=7),
                granularity=timedelta(hours=24), 
                # Aggregations: Average
            )

            if response and response.metrics:
                # Calculate average of the daily averages
                vm_cpu_metric = response.metrics[0]
                values = [m.average for m in vm_cpu_metric.timeseries[0].data if m.average is not None]
                if values:
                    avg_cpu = sum(values) / len(values)
                    resource['avg_cpu_percent'] = avg_cpu
                else:
                    resource['avg_cpu_percent'] = 0.0 # No data implies idle? Or just no data.
        except Exception as e:
            # Log but don't crash, metrics might not be enabled or permission delay
            logging.info(f"Using default metrics for {resource['name']} due to error: {e}")
            resource['avg_cpu_percent'] = 0.0 # Default/Fallback
