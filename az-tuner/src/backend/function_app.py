import logging
import azure.functions as func
import json
from core.discovery import ResourceDiscovery
from core.metrics import MetricsAnalyzer
from core.rules import RecommendationEngine
from core.cost import CostEstimator

app = func.FunctionApp()

# Global cache for recommendations (in-memory for simplicity in this demo, real world would use Storage/Database)
# For the purpose of "One Click" and "Serverless", we might persist to Blob Storage or just re-run on demand if fast enough.
# Let's persist to a global variable for now to serve via HTTP, assuming the container stays warm or we re-run.
cached_recommendations = []

@app.schedule(schedule="0 0 * * * *", arg_name="myTimer", run_on_startup=True,
              use_monitor=False) 
def recommendation_timer(myTimer: func.TimerRequest) -> None:
    """
    Timer trigger to run the analysis periodically.
    Runs on startup for immediate results during testing.
    """
    run_analysis()

@app.route(route="recommendations", auth_level=func.AuthLevel.ANONYMOUS)
def get_recommendations(req: func.HttpRequest) -> func.HttpResponse:
    """
    HTTP Trigger to retrieve the latest recommendations.
    Used by the Web UI.
    """
    # If cache is empty, run analysis (might be slow, but ensures data)
    if not cached_recommendations:
        run_analysis()
        
    return func.HttpResponse(
        json.dumps(cached_recommendations),
        mimetype="application/json",
        status_code=200
    )

def run_analysis():
    global cached_recommendations
    logging.info('Starting Azure Cloud Recommendation Analysis...')
    
    try:
        # 1. Discovery
        discovery = ResourceDiscovery()
        resources = discovery.scan_subscription()
        logging.info(f"Discovered {len(resources)} resources.")

        # 2. Metrics
        metrics_analyzer = MetricsAnalyzer()
        enriched_resources = metrics_analyzer.enrich_with_usage(resources)
        logging.info("Metrics collection complete.")

        # 3. Recommendations
        engine = RecommendationEngine()
        recommendations = engine.generate_recommendations(enriched_resources)
        logging.info(f"Generated {len(recommendations)} recommendations.")

        # 4. Cost Estimation
        estimator = CostEstimator()
        priced_recommendations = estimator.estimate_savings(recommendations)

        cached_recommendations = priced_recommendations
        logging.info("Analysis Complete.")
        
    except Exception as e:
        logging.error(f"Error during analysis: {str(e)}")
