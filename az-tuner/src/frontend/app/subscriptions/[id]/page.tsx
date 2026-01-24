'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function SubscriptionDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();
  const [subscription, setSubscription] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && params.id) {
      fetchSubscriptionDetails();
    }
  }, [status, params.id]);

  const fetchSubscriptionDetails = async () => {
    try {
      const response = await fetch(`/api/subscriptions/${params.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch subscription details');
      }
      const data = await response.json();
      setSubscription(data.subscription);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load subscription');
      router.push('/subscriptions');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!subscription) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-6">{subscription.azureSubscriptionName}</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600">Subscription ID: {subscription.azureSubscriptionId}</p>
          <p className="text-gray-600">Status: {subscription.status}</p>
        </div>
      </div>
    </div>
  );
}
