class RecommendationEngine:
    def generate_recommendations(self, resources):
        recommendations = []
        
        for resource in resources:
            r_type = resource.get('resource_type_label')
            
            if r_type == 'VM':
                self._check_vm(resource, recommendations)
            elif r_type == 'Disk':
                self._check_disk(resource, recommendations)
            elif r_type == 'SQL':
                # Placeholder for SQL logic
                pass
                
        return recommendations

    def _check_vm(self, resource, recommendations):
        # Rule 1: Idle VM (Low CPU)
        avg_cpu = resource.get('avg_cpu_percent', 100) # Default to 100 to avoid false positive if metric missing
        power_state = resource.get('powerState', '')
        
        if 'PowerState/running' in power_state and avg_cpu < 5.0:
            recommendations.append({
                'resourceId': resource['id'],
                'resourceName': resource['name'],
                'resourceType': 'Virtual Machine',
                'recommendation': 'Resize or Shutdown VM',
                'description': f"Average CPU is {avg_cpu:.2f}% over the last 7 days.",
                'action': 'Shutdown',
                'risk': 'Medium',
                'sku': resource.get('vmSize')
            })

    def _check_disk(self, resource, recommendations):
        # Rule 2: Unattached Disk
        disk_state = resource.get('diskState')
        # 'Unattached' state indicates it is not used
        if disk_state == 'Unattached':
             recommendations.append({
                'resourceId': resource['id'],
                'resourceName': resource['name'],
                'resourceType': 'Disk',
                'recommendation': 'Delete Unattached Disk',
                'description': f"Disk is unattached.",
                'action': 'Delete',
                'risk': 'Low',
                'sizeGB': resource.get('diskSizeGB')
            })
