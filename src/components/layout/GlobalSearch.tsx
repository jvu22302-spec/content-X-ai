import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, Folder, Type } from 'lucide-react';
import { loadFromLocalStorage } from '../../storage/local';
import { useNavigate } from 'react-router-dom';

export function GlobalSearch() {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const ref = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (query.trim().length === 0) {
            setResults([]);
            return;
        }

        const history = loadFromLocalStorage<any[]>('contentxai_history', []);
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);

        const searchLower = query.toLowerCase();

        const matchItem = (item: any, source: string) => {
            const topic = (item.topic || '').toLowerCase();
            const keyword = (item.keyword || '').toLowerCase();
            const type = (item.type || '').toLowerCase();
            if (topic.includes(searchLower) || keyword.includes(searchLower) || type.includes(searchLower)) {
                return {
                    ...item,
                    _source: source,
                };
            }
            return null;
        };

        const matchedHistory = history.map(h => matchItem(h, 'history')).filter(Boolean);
        const matchedProjects = projects.map(p => matchItem(p, 'project')).filter(Boolean);

        const allResults = [...matchedProjects, ...matchedHistory].slice(0, 10);
        setResults(allResults);
        setIsOpen(true);
    }, [query]);

    const handleSelect = (result: any) => {
        setIsOpen(false);
        setQuery('');
        
        // Let's navigate to history or projects for now
        // In a real app we might open a specific view, but we have lists there
        if (result._source === 'project') {
            navigate('/projects');
        } else {
            navigate('/history');
        }
    };

    return (
        <div ref={ref} className="relative w-full max-w-md">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                    type="text"
                    className="w-full pl-9 pr-4 py-2 border rounded-full text-sm bg-gray-50 focus:bg-white dark:bg-gray-800 dark:border-gray-700 dark:focus:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    placeholder="Search projects, history..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => { if (query.trim().length > 0) setIsOpen(true) }}
                />
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden z-50">
                    <ul className="max-h-96 overflow-y-auto">
                        {results.map((result, i) => (
                            <li 
                                key={result.id || i}
                                className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b last:border-b-0 border-gray-100 dark:border-gray-800 flex items-start space-x-3"
                                onClick={() => handleSelect(result)}
                            >
                                <div className="mt-0.5 text-gray-400">
                                    {result._source === 'project' ? <Folder className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                        {result.topic || 'Untitled'}
                                    </div>
                                    <div className="text-xs text-gray-500 capitalize">
                                        {result._source} • {result.type.replace('-', ' ')}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            
            {isOpen && query.trim().length > 0 && results.length === 0 && (
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-4 text-center text-sm text-gray-500 z-50">
                    No results found for "{query}"
                </div>
            )}
        </div>
    );
}
