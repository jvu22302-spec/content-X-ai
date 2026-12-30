const fs = require('fs');

fs.writeFileSync('src/pages/ContentPack.tsx', `
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Loader2, Save, Download, Copy, CheckCircle } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';

const PLATFORMS = ['SEO Package', 'Article/Content', 'Video Script', 'YouTube SEO', 'Instagram Content', 'TikTok Content', 'Facebook Content', 'LinkedIn Content', 'X/Twitter Content', 'Pinterest Content', 'Keywords', 'Hashtags'];

export function ContentPack() {
    const [formData, setFormData] = useState({
        topic: '', primaryKeyword: '', secondaryKeywords: '', targetAudience: '', contentGoal: 'Inform',
        language: 'English', tone: 'Professional', platforms: [] as string[]
    });
    
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [results, setResults] = useState<Record<string, any>>({});
    const [error, setError] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState<string>('Overview');
    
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
                        parsed = JSON.parse(data.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/, '').trim());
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

    const isGenerating = Object.values(loading).some(v => v);
    const tabs = ['Overview', ...PLATFORMS.filter(p => formData.platforms.includes(p) && (results[p] || error[p] || loading[p]))];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold">Complete Content Pack</h2>
                <p className="text-gray-500">Turn one idea into an entire cross-platform content package.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div><label className="text-sm font-medium">Topic *</label><Input required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} /></div>
                            <div><label className="text-sm font-medium">Primary Keyword</label><Input value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} /></div>
                            
                            <div className="pt-4 border-t border-gray-100">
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
                        <div className="flex justify-between items-center bg-white p-2 rounded-lg shadow-sm border border-gray-100">
                            <div className="flex space-x-2 overflow-x-auto no-scrollbar">
                                {tabs.map(tab => (
                                    <button 
                                        key={tab} 
                                        onClick={() => setActiveTab(tab)}
                                        className={\`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap \${activeTab === tab ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}\`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                            <div className="flex space-x-2 flex-shrink-0 ml-4">
                                <Button variant="outline" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save</Button>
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
                                                <div key={p} className="p-4 rounded-lg border border-gray-200">
                                                    <div className="font-medium text-sm">{p}</div>
                                                    <div className="mt-2">
                                                        {loading[p] ? <span className="text-blue-500 text-xs flex items-center"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Generating...</span>
                                                        : error[p] ? <span className="text-red-500 text-xs">Failed</span>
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
                                        {error[activeTab] && <Button variant="outline" size="sm" onClick={() => handleGenerate()}>Retry</Button>}
                                    </div>
                                    {loading[activeTab] ? (
                                        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
                                    ) : error[activeTab] ? (
                                        <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error[activeTab]}</div>
                                    ) : results[activeTab] ? (
                                        <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded-lg overflow-x-auto">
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
`);
