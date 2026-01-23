"use client";

import * as React from 'react';

interface WizardStepContentProps {
    ActiveStepComponent: React.FC<any>;
    componentProps?: Record<string, any>;
}

export const WizardStepContent: React.FC<WizardStepContentProps> = ({ ActiveStepComponent, componentProps }) => (
    <div className="flex-1 flex flex-col min-h-[300px] overflow-hidden">
        <div className="space-y-6 overflow-y-auto px-10 py-4">
            {ActiveStepComponent && <ActiveStepComponent {...componentProps} />}
        </div>
    </div>
);