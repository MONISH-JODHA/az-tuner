'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface SubscriptionFormData {
  azureSubscriptionId: string;
  azureSubscriptionName: string;
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

type WizardStep = 'intro' | 'prerequisites' | 'credentials' | 'test' | 'complete';

export default function SubscriptionWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<WizardStep>('intro');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<SubscriptionFormData>({
    azureSubscriptionId: '',
    azureSubscriptionName: '',
    tenantId: '',
    clientId: '',
    clientSecret: '',
  });

  const handleInputChange = (field: keyof SubscriptionFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add subscription');
      }

      const data = await response.json();
      toast.success('Subscription connected successfully!');
      setCurrentStep('complete');
      
      // Redirect to subscription details after a short delay
      setTimeout(() => {
        router.push(`/subscriptions/${data.subscription.id}`);
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || 'Failed to connect subscription');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'intro':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Connect Your Azure Subscription
              </h2>
              <p className="text-gray-600 mb-6">
                Connect your Azure subscription to start analyzing your cloud resources
                and receive cost optimization recommendations.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">
                What you'll need:
              </h3>
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  An active Azure subscription
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Owner or Contributor role on the subscription
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Permission to create Service Principals
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  About 5-10 minutes to complete setup
                </li>
              </ul>
            </div>

            <button
              onClick={() => setCurrentStep('prerequisites')}
              className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
            </button>
          </div>
        );

      case 'prerequisites':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Step 1: Create an Azure Service Principal
              </h2>
              <p className="text-gray-600 mb-6">
                A Service Principal is a security identity that allows CloudKeeper to
                access your Azure resources securely.
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Using Azure Portal:
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  <li>Go to <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">Azure Active Directory</span></li>
                  <li>Select <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">App registrations</span></li>
                  <li>Click <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">+ New registration</span></li>
                  <li>Name it <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">CloudKeeper-Tuner</span></li>
                  <li>Click <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">Register</span></li>
                </ol>
              </div>

              <div className="border-t border-gray-300 pt-4">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Using Azure CLI:
                </h3>
                <pre className="bg-gray-800 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <code>{`# Create the Service Principal
az ad sp create-for-rbac \\
  --name "CloudKeeper-Tuner" \\
  --role "Reader" \\
  --scopes /subscriptions/<YOUR_SUBSCRIPTION_ID>

# The output will contain credentials you'll need
# Make sure to save these values securely!`}</code>
                </pre>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start">
              <svg className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="text-yellow-800 text-sm">
                <strong>Important:</strong> Save the client secret value immediately. Azure only shows it once!
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep('intro')}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep('credentials')}
                className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next: Enter Credentials
              </button>
            </div>
          </div>
        );

      case 'credentials':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Step 2: Enter Your Azure Credentials
              </h2>
              <p className="text-gray-600 mb-6">
                Provide the credentials from your Service Principal to connect your subscription.
              </p>
            </div>

            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subscription ID *
                </label>
                <input
                  type="text"
                  value={formData.azureSubscriptionId}
                  onChange={(e) => handleInputChange('azureSubscriptionId', e.target.value)}
                  placeholder="12345678-1234-1234-1234-123456789012"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Find this in Azure Portal → Subscriptions
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subscription Name *
                </label>
                <input
                  type="text"
                  value={formData.azureSubscriptionName}
                  onChange={(e) => handleInputChange('azureSubscriptionName', e.target.value)}
                  placeholder="My Production Subscription"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  A friendly name to identify this subscription
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tenant ID *
                </label>
                <input
                  type="text"
                  value={formData.tenantId}
                  onChange={(e) => handleInputChange('tenantId', e.target.value)}
                  placeholder="87654321-4321-4321-4321-210987654321"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Find this in Azure AD → Properties → Tenant ID
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client ID (Application ID) *
                </label>
                <input
                  type="text"
                  value={formData.clientId}
                  onChange={(e) => handleInputChange('clientId', e.target.value)}
                  placeholder="11111111-2222-3333-4444-555555555555"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  From your Service Principal → Application (client) ID
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client Secret *
                </label>
                <input
                  type="password"
                  value={formData.clientSecret}
                  onChange={(e) => handleInputChange('clientSecret', e.target.value)}
                  placeholder="Your client secret value"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  From your Service Principal → Certificates & secrets
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
                <svg className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="text-blue-800 text-sm">
                  <strong>Security:</strong> Your credentials are encrypted and securely stored. We follow industry best practices to protect your data.
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep('prerequisites')}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                  disabled={isSubmitting}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.azureSubscriptionId || !formData.clientSecret}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Connecting...
                    </>
                  ) : (
                    'Connect Subscription'
                  )}
                </button>
              </div>
            </form>
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-6 text-center py-8">
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Subscription Connected Successfully!
              </h2>
              <p className="text-gray-600 mb-6">
                Your Azure subscription has been connected. We're starting the initial scan
                of your resources to generate optimization recommendations.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-left">
              <h3 className="font-semibold text-green-900 mb-3">Next Steps:</h3>
              <ul className="space-y-2 text-green-800">
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  The initial scan will take a few minutes to complete
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  You'll receive recommendations once the scan is complete
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  We'll automatically scan your subscription daily
                </li>
              </ul>
            </div>

            <p className="text-gray-500 text-sm">
              Redirecting to your subscription details...
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Progress indicator */}
          {currentStep !== 'complete' && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                {['intro', 'prerequisites', 'credentials'].map((step, index) => (
                  <div
                    key={step}
                    className={`flex items-center ${index < 2 ? 'flex-1' : ''}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                        currentStep === step
                          ? 'bg-blue-600 text-white'
                          : ['intro', 'prerequisites'].indexOf(currentStep) > index
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {['intro', 'prerequisites'].indexOf(currentStep) > index ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < 2 && (
                      <div
                        className={`h-1 flex-1 mx-2 ${
                          ['intro', 'prerequisites'].indexOf(currentStep) > index
                            ? 'bg-green-500'
                            : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step content */}
          {renderStep()}
        </div>
      </div>
    </div>
  );
}
