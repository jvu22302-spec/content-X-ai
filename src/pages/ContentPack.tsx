
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Loader2, Save, Download, Copy, CheckCircle } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';

const PLATFORMS = ['SEO Package', 'Article/Content', 'Video Script', 'YouTube SEO', 'Instagram Content', 'TikTok Content', 'Facebook Content', 'LinkedIn Content', 'X/Twitter Content', 'Pinterest Content', 'Keywords', 'Hashtags'];

import { useTitle } from '../hooks/useTitle';
export function ContentPack() {
    useTitle('Content X AI | Content Pack');
    const [formData, setFormData] = useState({
        topic: '', primaryKeyword: '', secondaryKeywords: '', targetAudience: '', contentGoal: 'Inform',
        language: 'English', tone: 'Professional', platforms: [] as string[]
    });
    
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [results, setResults] = useState<Record<string, any>>({});
    const [error, setError] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState<string>('Overview');
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    
    const handlePlatformToggle = (platform: string) => {
        setFormData(prev => ({
            ...prev,
            platforms: prev.platforms.includes(platform) 
                ? prev.platforms.filter(p => p !== platform)
                : [...prev.platforms, platform]
        }));
    };

    const handleGenerate = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (formData.platforms.length === 0) {
            alert('Please select at least one platform.');
            return;
        }

        const newResults = { ...results };
        const newLoading = { ...loading };
        const newError = { ...error };

        const opMap: Record<string, string> = {
            'SEO Package': 'seo',
            'Article/Content': 'content',
            'Video Script': 'script',
            'YouTube SEO': 'youtube-seo',
            'Instagram Content': 'instagram-seo',
            'TikTok Content': 'tiktok-seo',
            'Facebook Content': 'facebook-seo',
            'LinkedIn Content': 'linkedin-seo',
            'X/Twitter Content': 'x-seo',
            'Pinterest Content': 'pinterest-seo',
            'Keywords': 'keywords',
            'Hashtags': 'hashtags'
        };

        for (const platform of formData.platforms) {
            newLoading[platform] = true;
            newError[platform] = '';
            setLoading({ ...newLoading });
            setError({ ...newError });

            try {
                const response = await fetch('/.netlify/functions/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        operation: opMap[platform],
                        input: formData
                    })
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Failed to generate');
                
                let parsed = data;
                if (typeof data === 'string') {
                    try {
                        parsed = JSON.parse(data.replace(/^```json/i, '').replace(/```$/, '').trim());
                    } catch(e) {}
                }

                newResults[platform] = parsed;
            } catch (err: any) {
                newError[platform] = err.message;
            } finally {
                newLoading[platform] = false;
                setLoading({ ...newLoading });
                setResults({ ...newResults });
                setError({ ...newError });
            }
        }
    };

    
    const handleRetry = async (platform: string) => {
        const newLoading = { ...loading, [platform]: true };
        const newError = { ...error, [platform]: '' };
        setLoading(newLoading);
        setError(newError);

        const opMap: Record<string, string> = {
            'SEO Package': 'seo', 'Article/Content': 'content', 'Video Script': 'script',
            'YouTube SEO': 'youtube-seo', 'Instagram Content': 'instagram-seo',
            'TikTok Content': 'tiktok-seo', 'Facebook Content': 'facebook-seo',
            'LinkedIn Content': 'linkedin-seo', 'X/Twitter Content': 'x-seo',
            'Pinterest Content': 'pinterest-seo', 'Keywords': 'keywords', 'Hashtags': 'hashtags',
            'YouTube': 'youtube-seo', 'Instagram': 'instagram-seo', 'TikTok': 'tiktok-seo',
            'Facebook': 'facebook-seo', 'LinkedIn': 'linkedin-seo', 'X': 'x-seo', 'Pinterest': 'pinterest-seo'
        };

        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ operation: opMap[platform], input: formData })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to generate');
            
            let parsed = data;
            if (typeof data === 'string') {
                try {
                    parsed = JSON.parse(data.replace(/^```json/i, '').replace(/```$/, '').trim());
                } catch(e) {}
            }

            setResults(prev => ({ ...prev, [platform]: parsed }));
        } catch (err: any) {
            setError(prev => ({ ...prev, [platform]: err.message }));
        } finally {
            setLoading(prev => ({ ...prev, [platform]: false }));
        }
    };

    
    const handleSaveProject = () => {
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const newProject = {
            id: Date.now().toString(),
            type: 'content-pack',
            topic: formData.topic,
            createdAt: new Date().toISOString(),
            result: results
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };
    
    const handleSave = () => {
        if (Object.keys(results).length === 0) return;
        const history = loadFromLocalStorage<any[]>('contentxai_history', []);
        history.unshift({
            id: Date.now().toString(),
            type: 'content-pack',
            date: new Date().toISOString(),
            topic: formData.topic,
            keyword: formData.primaryKeyword,
            result: results
        });
        saveToLocalStorage('contentxai_history', history);
        alert('Content Pack saved to history!');
    };

    
    const copyToClipboard = (resultObj: any, key: string) => {
        let text = '';
        if (key === 'all') {
            Object.entries(resultObj).forEach(([plat, res]) => {
                text += `=== ${plat.toUpperCase()} ===\n\n`;
                if (typeof res === 'object') {
                    Object.entries(res as Record<string,any>).forEach(([k, v]) => {
                        text += k + ':\n';
                        if (Array.isArray(v)) {
                            text += v.map((i: any) => typeof i === 'string' ? '- ' + i : JSON.stringify(i)).join('\n') + '\n\n';
                        } else if (typeof v === 'object') {
                            text += JSON.stringify(v, null, 2) + '\n\n';
                        } else {
                            text += v + '\n\n';
                        }
                    });
                } else {
                    text += res + '\n\n';
                }
            });
        } else {
            const res = resultObj;
            if (typeof res === 'object') {
                Object.entries(res as Record<string,any>).forEach(([k, v]) => {
                    text += k + ':\n';
                    if (Array.isArray(v)) {
                        text += v.map((i: any) => typeof i === 'string' ? '- ' + i : JSON.stringify(i)).join('\n') + '\n\n';
                    } else if (typeof v === 'object') {
                        text += JSON.stringify(v, null, 2) + '\n\n';
                    } else {
                        text += v + '\n\n';
                    }
                });
            } else {
                text = String(res);
            }
        }
        navigator.clipboard.writeText(text.trim());
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };


    const getFormattedText = () => {
        let text = '';
        Object.entries(results).forEach(([plat, res]) => {
            text += `=== ${plat.toUpperCase()} ===\n\n`;
            if (typeof res === 'object') {
                Object.entries(res as Record<string,any>).forEach(([k, v]) => {
                    text += k + ':\n';
                    if (Array.isArray(v)) {
                        text += v.map((i: any) => typeof i === 'string' ? '- ' + i : JSON.stringify(i)).join('\n') + '\n\n';
                    } else if (typeof v === 'object') {
                        text += JSON.stringify(v, null, 2) + '\n\n';
                    } else {
                        text += v + '\n\n';
                    }
                });
            } else {
                text += res + '\n\n';
            }
        });
        return text.trim();
    };

    const getMarkdownText = () => {
        let text = '# ' + (formData.topic || 'ContentPack') + '\n\n';
        Object.entries(results).forEach(([plat, res]) => {
            text += `## ${plat.toUpperCase()}\n\n`;
            if (typeof res === 'object') {
                Object.entries(res as Record<string,any>).forEach(([k, v]) => {
                    text += '### ' + k + '\n';
                    if (Array.isArray(v)) {
                        text += v.map((i: any) => typeof i === 'string' ? '- ' + i : JSON.stringify(i)).join('\n') + '\n\n';
                    } else if (typeof v === 'object') {
                        text += '```json\n' + JSON.stringify(v, null, 2) + '\n```\n\n';
                    } else {
                        text += v + '\n\n';
                    }
                });
            } else {
                text += res + '\n\n';
            }
        });
        return text;
    };

    const handleExport = (type: 'txt' | 'json' | 'md') => {
        let content = '';
        let mime = 'text/plain';
        if (type === 'json') {
            content = JSON.stringify(results, null, 2);
            mime = 'application/json';
        } else if (type === 'md') {
            content = getMarkdownText();
            mime = 'text/markdown';
        } else {
            content = getFormattedText();
        }
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ContentPack_${formData.topic.substring(0, 20)}.${type}`;
        a.click();
        URL.revokeObjectURL(url);
    };


    const isGenerating = Object.values(loading).some(v => v);
    const tabs = ['Overview', ...PLATFORMS.filter(p => formData.platforms.includes(p) && (results[p] || error[p] || loading[p]))];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold dark:text-white">Complete Content Pack</h2>
                <p className="text-gray-500">Turn one idea into an entire cross-platform content package.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div><label className="text-sm font-medium">Topic *</label><Input required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} /></div>
                            <div><label className="text-sm font-medium">Primary Keyword</label><Input value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} /></div>
                            
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                                <label className="block text-sm font-medium mb-2">Sections to Generate</label>
                                <div className="space-y-1">
                                    {PLATFORMS.map(p => (
                                        <label key={p} className="flex items-center space-x-2 text-sm">
                                            <input type="checkbox" checked={formData.platforms.includes(p)} onChange={() => handlePlatformToggle(p)} className="rounded border-gray-300" />
                                            <span>{p}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            
                            <Button type="submit" className="w-full" disabled={isGenerating}>
                                {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate Pack'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="lg:col-span-3 space-y-4">
                    {Object.keys(results).length > 0 && (
                        <div className="flex justify-between items-center bg-white dark:bg-gray-900 p-2 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
                            <div className="flex space-x-2 overflow-x-auto no-scrollbar">
                                {tabs.map(tab => (
                                    <button 
                                        key={tab} 
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap ${activeTab === tab ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                            <div className="flex space-x-2 flex-shrink-0 ml-4">
                                <Button variant="outline" size="sm" onClick={() => copyToClipboard(results, 'all')}>
                                    {copiedKey === 'all' ? <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />} Copy All
                                </Button>
                                <select className="text-sm border rounded-lg px-2 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300" onChange={(e) => { if(e.target.value) { handleExport(e.target.value as any); e.target.value = ''; } }}>
            <option value="">Export...</option>
            <option value="txt">Export TXT</option>
            <option value="md">Export Markdown</option>
            <option value="json">Export JSON</option>
        </select>
                                <Button variant="outline" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save History</Button> <Button variant="outline" size="sm" onClick={handleSaveProject}><Save className="w-4 h-4 mr-2" /> Save Project</Button>
                            </div>
                        </div>
                    )}

                    <Card>
                        <CardContent className="p-6">
                            {activeTab === 'Overview' ? (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Overview</h3>
                                    {formData.platforms.length === 0 ? (
                                        <p className="text-gray-500">Select platforms and generate.</p>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {formData.platforms.map(p => (
                                                <div key={p} className="p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                                                    <div className="font-medium text-sm">{p}</div>
                                                    <div className="mt-2">
                                                        {loading[p] ? <span className="text-blue-500 text-xs flex items-center"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Generating...</span>
                                                        : error[p] ? <span className="text-red-500 text-xs flex items-center">Failed</span>
                                                        : results[p] ? <span className="text-green-500 text-xs flex items-center"><CheckCircle className="w-3 h-3 mr-1" /> Generated</span>
                                                        : <span className="text-gray-400 text-xs">Waiting...</span>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold">{activeTab}</h3>
                                        <div className="space-x-2">
                                            {results[activeTab] && (
                                                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(results[activeTab], activeTab)}>
                                                    {copiedKey === activeTab ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                                </Button>
                                            )}
                                            {error[activeTab] && <Button variant="outline" size="sm" onClick={() => handleRetry(activeTab)}>Retry</Button>}
                                        </div>
                                    </div>
                                    {loading[activeTab] ? (
                                        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
                                    ) : error[activeTab] ? (
                                        <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error[activeTab]}</div>
                                    ) : results[activeTab] ? (
                                        <pre className="whitespace-pre-wrap text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto">
                                            {typeof results[activeTab] === 'string' ? results[activeTab] : JSON.stringify(results[activeTab], null, 2)}
                                        </pre>
                                    ) : null}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
