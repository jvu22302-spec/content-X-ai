import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Menu, X } from 'lucide-react';
import { GlobalSearch } from './GlobalSearch';
import { Adsterra160x300, Adsterra160x600, AdsterraSmartlink, useMediaQuery } from '../ads/AdsterraAds';

export function AppLayout() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const isDesktopMd = useMediaQuery('(min-width: 768px)');
    const isWideXl = useMediaQuery('(min-width: 1280px)');

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans">
            <Sidebar />
            
            {/* Mobile Sidebar overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 flex md:hidden">
                    <div 
                        className="fixed inset-0 bg-gray-600 bg-opacity-75" 
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white dark:bg-gray-900 pt-5 pb-4">
                        <div className="absolute top-0 right-0 -mr-12 pt-2">
                            <button
                                type="button"
                                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <span className="sr-only">Close sidebar</span>
                                <X className="h-6 w-6 text-white" aria-hidden="true" />
                            </button>
                        </div>
                        <div className="flex flex-shrink-0 items-center px-4">
                            <a href="/" className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
                                <img 
                                    src="/logo.png" 
                                    alt="Content X AI" 
                                    className="w-8 h-8 rounded-lg object-contain shrink-0 shadow-sm border border-gray-200/80 dark:border-gray-700/80" 
                                />
                                <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                                    Content X <span className="text-blue-600 dark:text-blue-400">AI</span>
                                </span>
                            </a>
                        </div>
                        <div className="mt-5 h-0 flex-1 overflow-y-auto">
                            {/* Simple inline mobile nav to avoid duplicating Sidebar logic, 
                                but in a real app we'd extract the nav links to a shared component */}
                            <nav className="space-y-1 px-2">
                                {['/', '/seo', '/content', '/scripts', '/social-seo', '/hashtags', '/content-pack', '/history', '/projects', '/settings'].map(path => (
                                    <a key={path} href={path} className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 group flex items-center rounded-md px-2 py-2 text-base font-medium">
                                        {path === '/' ? 'Dashboard' : path.replace('/', '').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-1 flex-col overflow-hidden">
                
                <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 md:px-6 z-30">
                    <div className="flex items-center gap-2 md:hidden">
                        <button
                            type="button"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                            onClick={() => setMobileMenuOpen(true)}
                        >
                            <span className="sr-only">Open sidebar</span>
                            <Menu className="h-6 w-6" aria-hidden="true" />
                        </button>
                        <a href="/" className="flex items-center shrink-0" aria-label="Content X AI">
                            <img 
                                src="/logo.png" 
                                alt="Content X AI" 
                                className="w-8 h-8 rounded-lg object-contain shrink-0 shadow-sm border border-gray-200/80 dark:border-gray-700/80" 
                            />
                        </a>
                    </div>
                    <div className="flex flex-1 justify-center md:justify-start lg:ml-4">
                        <GlobalSearch />
                    </div>
                    <div className="flex justify-end ml-4">
                        <span className="text-sm text-gray-500 dark:text-gray-400 hidden lg:block">
                            AI Content, SEO & Social Media Growth Studio
                        </span>
                    </div>
                </header>


                <div className="flex flex-1 min-h-0 overflow-hidden">
                    <main className="flex-1 overflow-y-auto p-4 md:p-8">
                        <div className="mx-auto max-w-7xl flex flex-col min-h-full">
                            <div className="flex-1">
                                <Outlet />
                            </div>
                            <footer className="mt-10 pt-6 pb-2 border-t border-gray-200 dark:border-gray-800 flex flex-col items-center gap-6">
                                {!isDesktopMd && <Adsterra160x300 />}
                                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
                                    <span>© {new Date().getFullYear()} Content X AI</span>
                                    <AdsterraSmartlink variant="footer" />
                                </div>
                            </footer>
                        </div>
                    </main>

                    {isWideXl && (
                        <div className="hidden xl:flex w-[184px] flex-shrink-0 flex-col items-center overflow-y-auto border-l border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 py-6 px-3">
                            <div className="sticky top-0">
                                <Adsterra160x600 />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
