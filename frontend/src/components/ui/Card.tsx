import React, { type HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

export const Card: React.FC<HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => {
    return (
        <div
            className={twMerge("bg-surface/40 backdrop-blur-2xl rounded-2xl p-8 shadow-2xl border border-white/10 relative overflow-hidden", className)}
            {...props}
        >
            {children}
        </div>
    );
};
