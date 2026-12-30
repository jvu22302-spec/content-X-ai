import React from 'react';

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ children, className = '', ...props }: DivProps) {
    return (
        <div className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardHeader({ children, className = '', ...props }: DivProps) {
    return <div className={`p-6 border-b border-gray-100 dark:border-gray-700 ${className}`} {...props}>{children}</div>;
}

export function CardTitle({ children, className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return <h3 className={`text-lg font-semibold text-gray-900 dark:text-white ${className}`} {...props}>{children}</h3>;
}

export function CardContent({ children, className = '', ...props }: DivProps) {
    return <div className={`p-6 ${className}`} {...props}>{children}</div>;
}
