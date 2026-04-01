import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Steps } from '@/components/ui/Steps';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';

export interface StepItem {
  title: string;
  description?: string;
  content: React.ReactNode;
  onNext?: () => Promise<boolean> | boolean;
}

export interface StepFormProps {
  steps: StepItem[];
  onFinish?: () => Promise<void> | void;
  className?: string;
}

export const StepForm: React.FC<StepFormProps> = ({ steps, onFinish, className }) => {
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    const step = steps[current];
    if (step.onNext) {
      setLoading(true);
      try {
        const canNext = await step.onNext();
        if (!canNext) return;
      } catch (e) {
        console.error(e);
        return;
      } finally {
        setLoading(false);
      }
    }
    setCurrent(prev => prev + 1);
  };

  const handlePrev = () => {
    setCurrent(prev => prev - 1);
  };

  const handleSubmit = async () => {
    const step = steps[current];
    if (step.onNext) {
      setLoading(true);
      try {
        const canNext = await step.onNext();
        if (!canNext) return;
      } catch (e) {
        console.error(e);
        return;
      } finally {
        setLoading(false);
      }
    }
    
    if (onFinish) {
      setLoading(true);
      try {
        await onFinish();
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className={cn("space-y-8", className)}>
      <Steps current={current} items={steps.map(s => ({ title: s.title, description: s.description }))} />
      
      <Card className="p-6 min-h-[300px] flex flex-col">
        <div className="flex-1 animate-in fade-in-50 slide-in-from-right-2 duration-300">
          {steps[current]?.content}
        </div>
        
        <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-100">
          <Button 
            variant="outline" 
            onClick={handlePrev} 
            disabled={current === 0 || loading}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          
          {current < steps.length - 1 ? (
            <Button onClick={handleNext} loading={loading}>
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} loading={loading}>
              Submit
              <Check className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
