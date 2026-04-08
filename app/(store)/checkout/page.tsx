'use client';

import { useState } from 'react';
import { DeliveryStep } from './steps/DeliveryStep';
import { ReviewStep } from './steps/ReviewStep';
import { PaymentStep } from './steps/PaymentStep';
import { cn } from '@/lib/utils';

const STEPS = ['Delivery', 'Review', 'Payment'] as const;
type Step = (typeof STEPS)[number];

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState<Step>('Delivery');
  const [deliveryData, setDeliveryData] = useState<Record<string, unknown> | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(currentStep);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {/* Step indicator */}
      <ol className="mb-10 flex items-center gap-4">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-2">
            <span
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold',
                i < stepIndex
                  ? 'bg-green-500 text-white'
                  : i === stepIndex
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              )}
            >
              {i + 1}
            </span>
            <span
              className={cn(
                'text-sm font-medium',
                i === stepIndex ? 'text-gray-900' : 'text-gray-400'
              )}
            >
              {step}
            </span>
            {i < STEPS.length - 1 && (
              <span className="flex-1 border-t border-gray-200" />
            )}
          </li>
        ))}
      </ol>

      {currentStep === 'Delivery' && (
        <DeliveryStep
          onNext={(data) => {
            setDeliveryData(data);
            setCurrentStep('Review');
          }}
        />
      )}
      {currentStep === 'Review' && deliveryData && (
        <ReviewStep
          deliveryData={deliveryData}
          onBack={() => setCurrentStep('Delivery')}
          onNext={(id) => {
            setOrderId(id);
            setCurrentStep('Payment');
          }}
        />
      )}
      {currentStep === 'Payment' && orderId && (
        <PaymentStep orderId={orderId} />
      )}
    </div>
  );
}
