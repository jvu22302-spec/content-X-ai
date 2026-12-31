
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { loadFromLocalStorage } from '../storage/local';
import { Search, FileText, Video, Share2, Hash, Package, FileEdit } from 'lucide-react';
import { AdsterraSmartlink } from '../components/ads/AdsterraAds';

import { useTitle } from '../hooks/useTitle';
export function Dashboard() {
    useTitle('Content X AI | Dashboard');
    const navigate = useNavigate();
    
    // Stats
    const [stats, setStats] = useState({ projects: 0, generations: 0, drafts: 0, recent: [] as any[] });

    useEffect(() => {
        const history = loadFromLocalStorage<any[]>('contentxai_history', []);
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const drafts = loadFromLocalStorage<any[]>('contentxai_drafts', []);
        
        setStats({
            projects: projects.length,
            generations: history.length,
            drafts: drafts.length,
            recent: history.slice(0, 5)
        });
    }, []);

    const quickActions = [
        { title: 'SEO Strategy', desc: 'Generate complete SEO plans', icon: Search, path: '/seo', color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
        { title: 'Write Content', desc: 'Articles, blogs & copy', icon: FileText, path: '/content', color: 'text-green-500 bg-green-50 dark:bg-green-900/20' },
        { title: 'Video Scripts', desc: 'YouTube & short-form', icon: Video, path: '/scripts', color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
        { title: 'Social Media', desc: 'Platform-specific posts', icon: Share2, path: '/social-seo', color: 'text-pink-500 bg-pink-50 dark:bg-pink-900/20' },
        { title: 'Hashtags & Keywords', desc: 'Find trending tags', icon: Hash, path: '/hashtags', color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20' },
        { title: 'Content Pack', desc: 'All-in-one generation', icon: Package, path: '/content-pack', color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' },
        { title: 'Repurpose', desc: 'Adapt existing content', icon: FileEdit, path: '/repurpose', color: 'text-teal-500 bg-teal-50 dark:bg-teal-900/20' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-start sm:items-center gap-4">
                <img 
                    src="/logo.png" 
                    alt="Content X AI" 
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-contain shrink-0 shadow-sm border border-gray-200/80 dark:border-gray-700/80" 
                />
                <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight dark:text-white">Welcome to Content X AI</h1>
                    <p className="text-base sm:text-lg text-gray-500 dark:text-gray-400">Your AI-powered content, SEO & social media growth studio.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Projects</div>
                        <div className="text-3xl font-bold dark:text-white">{stats.projects}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Saved Generations</div>
                        <div className="text-3xl font-bold dark:text-white">{stats.generations}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Drafts</div>
                        <div className="text-3xl font-bold dark:text-white">{stats.drafts}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold dark:text-white">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {quickActions.map(action => (
                            <button
                                key={action.title}
                                onClick={() => navigate(action.path)}
                                className="flex items-start p-4 border rounded-xl hover:shadow-md transition-shadow bg-white dark:bg-gray-900 dark:border-gray-800 text-left group"
                            >
                                <div className={`p-3 rounded-lg ${action.color} mr-4`}>
                                    <action.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{action.title}</h3>
                                    <p className="text-sm text-gray-500 mt-1">{action.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <h2 className="text-xl font-bold dark:text-white">Recent Activity</h2>
                    <Card>
                        <CardContent className="p-0">
                            {stats.recent.length === 0 ? (
                                <div className="p-6 text-center text-gray-500">No recent activity.</div>
                            ) : (
                                <div className="divide-y dark:divide-gray-800">
                                    {stats.recent.map((item, i) => (
                                        <div key={i} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer" onClick={() => navigate('/history')}>
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 capitalize bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded">
                                                    {item.type.replace('-', ' ')}
                                                </span>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(item.date || item.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                                                {item.topic || 'Untitled'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {stats.recent.length > 0 && (
                                <div className="p-3 border-t dark:border-gray-800 text-center">
                                    <button onClick={() => navigate('/history')} className="text-sm text-blue-600 hover:underline dark:text-blue-400">
                                        View All History
                                    </button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <AdsterraSmartlink variant="card" />
                </div>
            </div>
        </div>
    );
}
