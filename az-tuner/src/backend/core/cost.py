class CostEstimator:
    def __init__(self):
        # Simplified Static Pricing Map (Monthly Cost in USD)
        # In a real app, query the Retail Prices API
        self.pricing_map = {
            'Standard_D2s_v3': 70.0,
            'Standard_B1s': 8.0,
            'Standard_D4s_v3': 140.0,
            # Disks
            '128': 5.0, # Standard SSD estimate
            '1024': 40.0,
            '32': 2.5
        }

    def estimate_savings(self, recommendations):
        priced_recs = []
        for rec in recommendations:
            savings = 0.0
            
            if rec['resourceType'] == 'Virtual Machine':
                sku = rec.get('sku', 'Standard_B1s')
                savings = self.pricing_map.get(sku, 50.0) # Default estimate
                
            elif rec['resourceType'] == 'Disk':
                size = str(rec.get('sizeGB', '128'))
                savings = self.pricing_map.get(size, 5.0)

            rec['estimatedMonthlySavings'] = savings
            rec['currency'] = 'USD'
            priced_recs.append(rec)
            
        return priced_recs
