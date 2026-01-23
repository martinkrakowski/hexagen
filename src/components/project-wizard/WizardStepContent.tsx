"use client";

import * as React from 'react';

export const WizardStepContent = ({ ActiveStepComponent }: { ActiveStepComponent: React.FC }) => (
    <div className="flex-1 flex flex-col min-h-[300px] overflow-hidden">
        <div className="space-y-6 overflow-y-auto px-10 py-4">
            {ActiveStepComponent && <ActiveStepComponent />}
        </div>
    </div>
);
