import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';

export const ADSTERRA_CONFIG = {
    smartlinkUrl: 'https://arwf.org/4/8ed0405df88b48821baa9da214a7be58',
    banner160x300Key: 'f335e72d46544111979a6fa2d6bf9387',
    banner160x600Key: 'cd065b6165463f6091bae22da63c0045',
    scriptBaseUrl: 'https://bicea.org/22',
} as const;

export function useMediaQuery(query: string): boolean {
    const getMatch = () => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return false;
        }
        return window.matchMedia(query).matches;
    };

    const [matches, setMatches] = useState<boolean>(getMatch);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return;
        }
        const mediaQueryList = window.matchMedia(query);
        const handleChange = (event: MediaQueryListEvent) => setMatches(event.matches);

        setMatches(mediaQueryList.matches);
        mediaQueryList.addEventListener('change', handleChange);
        return () => mediaQueryList.removeEventListener('change', handleChange);
    }, [query]);

    return matches;
}

interface AdsterraBannerProps {
    adKey: string;
    width: number;
    height: number;
    label?: string;
    className?: string;
}

/**
 * Renders an Adsterra iframe banner inside an isolated srcDoc iframe so multiple
 * banners defining global `atOptions` can run concurrently without colliding in a React SPA.
 */
export const AdsterraBanner = React.memo(function AdsterraBanner({
    adKey,
    width,
    height,
    label = 'Sponsored',
    className = '',
}: AdsterraBannerProps) {
    const srcDoc = useMemo(() => {
        const scriptUrl = `${ADSTERRA_CONFIG.scriptBaseUrl}/${adKey}`;
        return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base target="_blank" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: transparent;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${adKey}',
        'format' : 'iframe',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${scriptUrl}"></script>
  </body>
</html>`;
    }, [adKey, width, height]);

    const sizeClass =
        width === 160 && height === 600
            ? 'w-[160px] h-[600px]'
            : 'w-[160px] h-[300px]';

    return (
        <aside
            aria-label={label}
            className={`flex flex-col items-center ${className}`}
        >
            <span className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {label}
            </span>
            <div
                className={`${sizeClass} overflow-hidden rounded-lg border border-gray-200/80 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/70`}
            >
                <iframe
                    title={`Advertisement ${width}x${height}`}
                    srcDoc={srcDoc}
                    width={width}
                    height={height}
                    scrolling="no"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className={`${sizeClass} block border-0 overflow-hidden`}
                />
            </div>
        </aside>
    );
});

export function Adsterra160x300({ className = '' }: { className?: string }) {
    return (
        <AdsterraBanner
            adKey={ADSTERRA_CONFIG.banner160x300Key}
            width={160}
            height={300}
            label="Ad"
            className={className}
        />
    );
}

export function Adsterra160x600({ className = '' }: { className?: string }) {
    return (
        <AdsterraBanner
            adKey={ADSTERRA_CONFIG.banner160x600Key}
            width={160}
            height={600}
            label="Ad"
            className={className}
        />
    );
}

interface SmartlinkProps {
    variant?: 'card' | 'footer';
    className?: string;
}

export function AdsterraSmartlink({ variant = 'card', className = '' }: SmartlinkProps) {
    if (variant === 'footer') {
        return (
            <a
                href={ADSTERRA_CONFIG.smartlinkUrl}
                target="_blank"
                rel="noopener sponsored"
                className={`inline-flex items-center gap-2 rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100/80 dark:hover:bg-blue-900/50 transition-colors ${className}`}
            >
                <span className="rounded bg-blue-600/10 dark:bg-blue-400/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    Ad
                </span>
                <span>Explore Recommended Creator Tools</span>
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
            </a>
        );
    }

    return (
        <a
            href={ADSTERRA_CONFIG.smartlinkUrl}
            target="_blank"
            rel="noopener sponsored"
            className={`group block rounded-xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-blue-50/80 to-indigo-50/60 dark:from-gray-900 dark:to-blue-950/30 p-5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 transition-all ${className}`}
        >
            <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1 rounded bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                    <Sparkles className="w-3 h-3" />
                    Sponsored
                </span>
                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
            </div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                Recommended Creator Offer
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                Discover helpful tools and partner offers curated to support your workflow.
            </p>
        </a>
    );
}
