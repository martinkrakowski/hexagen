"use client";

import Image from 'next/image';

export const HexRocketIllustration = () => (
    <div className="hidden md:flex md:w-1/3 bg-gray-50 items-center justify-center p-8 border-r border-gray-100">
        <Image
            src="/images/rocket-illustration.png"
            alt="HexaGen Rocket Illustration"
            width={280}
            height={280}
            className="mix-blend-multiply opacity-90"
        />
    </div>
);
