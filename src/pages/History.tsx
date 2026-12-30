
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Trash2, Copy, FileText, Search } from 'lucide-react';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/local';

import { useTitle } from '../hooks/useTitle';
export function History() {
    useTitle('Content X AI | History');
    const [history, setHistory] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        setHistory(loadFromLocalStorage<any[]>('contentxai_history', []));
    }, []);

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this history item?')) {
            const newHistory = history.filter(h => h.id !== id);
            setHistory(newHistory);
            saveToLocalStorage('contentxai_history', newHistory);
        }
    };

    const handleClearAll = () => {
        if (window.confirm('Are you sure you want to clear all history? This cannot be undone.')) {
            setHistory([]);
            saveToLocalStorage('contentxai_history', []);
        }
    };

    const filteredHistory = history.filter(h => {
        const matchesSearch = h.topic?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              h.keyword?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              h.type?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'All' || h.type.toLowerCase() === filter.toLowerCase();
        return matchesSearch && matchesFilter;
    });

    const types = ['All', ...Array.from(new Set(history.map(h => h.type))).sort()];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold dark:text-white">History</h2>
                    <p className="text-gray-500">Your recent generations and saved content.</p>
                </div>
                {history.length > 0 && (
                    <Button variant="outline" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleClearAll}>
                        <Trash2 className="w-4 h-4 mr-2" /> Clear History
                    </Button>
                )}
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input 
                                placeholder="Search history..." 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <select 
                            className="p-2 border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 text-sm"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            {types.map(t => <option key={t as string} value={t as string}>{t as string}</option>)}
                        </select>
                    </div>
                </CardHeader>
                <CardContent>
                    {filteredHistory.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No history found.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredHistory.map(item => (
                                <div key={item.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-lg dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <div className="mb-4 sm:mb-0">
                                        <div className="flex items-center space-x-2">
                                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
                                                {item.type.replace('-', ' ')}
                                            </span>
                                            <h4 className="font-semibold dark:text-white">{item.topic || 'Untitled'}</h4>
                                        </div>
                                        <div className="text-sm text-gray-500 mt-1">
                                            {new Date(item.date).toLocaleString()} {item.keyword && ` • ${item.keyword}`}
                                        </div>
                                    </div>
                                    <div className="flex space-x-2 w-full sm:w-auto">
                                        <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => {
                                            navigator.clipboard.writeText(JSON.stringify(item.result, null, 2));
                                            alert('Copied to clipboard as JSON!');
                                        }}>
                                            <Copy className="w-4 h-4 mr-2" /> Copy
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex-1 sm:flex-none text-red-600 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
