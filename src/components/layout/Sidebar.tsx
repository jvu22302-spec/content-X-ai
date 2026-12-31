import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Search, 
    FileText, 
    Video, 
    Share2, 
    Hash, 
    Package, 
    History, 
    FolderKanban, 
    Settings 
} from 'lucide-react';
import { Adsterra160x300, useMediaQuery } from '../ads/AdsterraAds';

export function Sidebar() {
    const isDesktopMd = useMediaQuery('(min-width: 768px)');
    const navItems = [
        { label: 'Dashboard', path: '/', icon: LayoutDashboard },
        { label: 'SEO Generator', path: '/seo', icon: Search },
        { label: 'Content Generator', path: '/content', icon: FileText },
        { label: 'Script Generator', path: '/scripts', icon: Video },
        { label: 'Social SEO', path: '/social-seo', icon: Share2 },
        { label: 'Hashtags & Keywords', path: '/hashtags', icon: Hash },
        { label: 'Repurpose Content', path: '/repurpose', icon: FileText },
        { label: 'Content Pack', path: '/content-pack', icon: Package },
        { label: 'History', path: '/history', icon: History },
        { label: 'Saved Projects', path: '/projects', icon: FolderKanban },
        { label: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 hidden md:flex flex-col">
            <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
                <NavLink to="/" className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
                    <img 
                        src="/logo.png" 
                        alt="Content X AI" 
                        className="w-8 h-8 rounded-lg object-contain shrink-0 shadow-sm border border-gray-200/80 dark:border-gray-700/80" 
                    />
                    <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        Content X <span className="text-blue-600 dark:text-blue-400">AI</span>
                    </span>
                </NavLink>
            </div>
            
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                isActive
                                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                            }`
                        }
                    >
                        <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                        {item.label}
                    </NavLink>
                ))}
                {isDesktopMd && (
                    <div className="mt-6 pt-4 pb-2 border-t border-gray-200 dark:border-gray-800 flex justify-center">
                        <Adsterra160x300 />
                    </div>
                )}
            </nav>
        </aside>
    );
}
