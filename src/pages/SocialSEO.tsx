
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Loader2, Share2, Copy, CheckCircle, Save, Download } from 'lucide-react';
import { SocialSEOResult, YouTubeSEOResult, InstagramSEOResult, TikTokSEOResult, FacebookSEOResult, LinkedInSEOResult, XSEOResult, PinterestSEOResult } from '../types';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';

const PLATFORMS = ['YouTube', 'Instagram', 'TikTok', 'Facebook', 'LinkedIn', 'X', 'Pinterest'];
const GOALS = ['Inform', 'Educate', 'Engage', 'Promote', 'Convert', 'Generate Leads', 'Increase Awareness', 'Build Authority', 'Drive Traffic', 'Drive Sales', 'Grow Followers'];
const TONES = ['Professional', 'Friendly', 'Casual', 'Educational', 'Persuasive', 'Expert', 'Storytelling', 'Motivational', 'Conversational', 'Bold'];
const LANGUAGES = ['English', 'Urdu', 'Roman Urdu', 'Arabic', 'Spanish', 'French', 'German', 'Custom Language'];

import { useTitle } from '../hooks/useTitle';
export function SocialSEO() {
    useTitle('Content X AI | Social Media SEO');
    const [formData, setFormData] = useState({
        topic: '', primaryKeyword: '', secondaryKeywords: '', targetAudience: '', contentGoal: 'Inform',
        language: 'English', tone: 'Professional', contentType: 'Video', platforms: [] as string[],
        country: '', cta: ''
    });
    
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [results, setResults] = useState<SocialSEOResult>({});
    const [error, setError] = useState<Record<string, string>>({});
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const handlePlatformToggle = (platform: string) => {
        setFormData(prev => ({
            ...prev,
            platforms: prev.platforms.includes(platform) 
                ? prev.platforms.filter(p => p !== platform)
                : [...prev.platforms, platform]
        }));
    };

    const handleSelectAll = () => setFormData(prev => ({ ...prev, platforms: [...PLATFORMS] }));
    const handleClearAll = () => setFormData(prev => ({ ...prev, platforms: [] }));

    const handleGenerate = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (formData.platforms.length === 0) {
            alert('Please select at least one platform.');
            return;
        }

        const newResults = { ...results };
        const newLoading = { ...loading };
        const newError = { ...error };

        // Process sequentially or parallel
        for (const platform of formData.platforms) {
            newLoading[platform] = true;
            newError[platform] = '';
            setLoading({ ...newLoading });
            setError({ ...newError });

            try {
                const opMap: Record<string, string> = {
                    'YouTube': 'youtube-seo',
                    'Instagram': 'instagram-seo',
                    'TikTok': 'tiktok-seo',
                    'Facebook': 'facebook-seo',
                    'LinkedIn': 'linkedin-seo',
                    'X': 'x-seo',
                    'Pinterest': 'pinterest-seo'
                };
                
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

                (newResults as any)[platform.toLowerCase()] = parsed;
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

            setResults(prev => ({ ...prev, [platform.toLowerCase()]: parsed }));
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
            type: 'social',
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
            type: 'social',
            date: new Date().toISOString(),
            topic: formData.topic,
            keyword: formData.primaryKeyword,
            result: results
        });
        saveToLocalStorage('contentxai_history', history);
        alert('Saved to local history!');
    };

    
    const copyToClipboard = (resultObj: any, key: string) => {
        let text = '';
        if (typeof resultObj === 'object') {
            Object.entries(resultObj).forEach(([k, v]) => {
                if (k === 'score') return;
                text += k.replace(/([A-Z])/g, ' $1').trim().toUpperCase() + ':\n';
                if (Array.isArray(v)) {
                    if (typeof v[0] === 'string') {
                        text += v.map((i) => '- ' + i).join('\n') + '\n\n';
                    } else {
                        text += JSON.stringify(v, null, 2) + '\n\n';
                    }
                } else {
                    text += v + '\n\n';
                }
            });
        } else {
            text = String(resultObj);
        }
        navigator.clipboard.writeText(text.trim());
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const copyAll = () => {
        let allText = '';
        Object.entries(results).forEach(([plat, res]) => {
            allText += `=== ${plat.toUpperCase()} ===\n\n`;
            Object.entries(res).forEach(([k, v]) => {
                if (k === 'score') return;
                allText += k.replace(/([A-Z])/g, ' $1').trim().toUpperCase() + ':\n';
                if (Array.isArray(v)) {
                    if (typeof v[0] === 'string') {
                        allText += v.map((i: any) => '- ' + i).join('\n') + '\n\n';
                    } else {
                        allText += JSON.stringify(v, null, 2) + '\n\n';
                    }
                } else {
                    allText += v + '\n\n';
                }
            });
            allText += '\n\n';
        });
        navigator.clipboard.writeText(allText.trim());
        setCopiedKey('all');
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
        let text = '# ' + (formData.topic || 'SocialSEO') + '\n\n';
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
        a.download = `SocialSEO_${formData.topic.substring(0, 20)}.${type}`;
        a.click();
        URL.revokeObjectURL(url);
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Social Media SEO</h2>
                    <p className="text-gray-500 dark:text-gray-400">Optimize your content for discovery, engagement and search across every major platform.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Optimization Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Topic *</label>
                                <Input required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g. 5 Morning Habits" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Primary Keyword *</label>
                                <Input required value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} placeholder="morning routine" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Secondary Keywords</label>
                                <Input value={formData.secondaryKeywords} onChange={e => setFormData({...formData, secondaryKeywords: e.target.value})} placeholder="productivity, habits" />
                            </div>
                            
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium">Platforms *</label>
                                    <div className="space-x-2 text-xs">
                                        <button type="button" onClick={handleSelectAll} className="text-blue-600">All</button>
                                        <button type="button" onClick={handleClearAll} className="text-gray-500">Clear</button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {PLATFORMS.map(p => (
                                        <label key={p} className="flex items-center space-x-2 text-sm">
                                            <input type="checkbox" checked={formData.platforms.includes(p)} onChange={() => handlePlatformToggle(p)} className="rounded border-gray-300" />
                                            <span>{p}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Language</label>
                                    <Select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})}>
                                        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                                    </Select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Tone</label>
                                    <Select value={formData.tone} onChange={e => setFormData({...formData, tone: e.target.value})}>
                                        {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </Select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Content Goal</label>
                                <Select value={formData.contentGoal} onChange={e => setFormData({...formData, contentGoal: e.target.value})}>
                                    {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                                </Select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Call to Action (Optional)</label>
                                <Input value={formData.cta} onChange={e => setFormData({...formData, cta: e.target.value})} placeholder="Link in bio" />
                            </div>

                            <Button type="submit" className="w-full" disabled={Object.values(loading).some(v => v)}>
                                {Object.values(loading).some(v => v) ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate Optimization'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="lg:col-span-2 space-y-6">
                    {Object.keys(results).length > 0 && (
                        
                        <div className="flex justify-end space-x-2">
                            <Button variant="outline" size="sm" onClick={copyAll}>
                                {copiedKey === 'all' ? <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />} Copy All
                            </Button>
                            <Button variant="outline" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save History</Button> <Button variant="outline" size="sm" onClick={handleSaveProject}><Save className="w-4 h-4 mr-2" /> Save Project</Button>
                            <select className="text-sm border rounded-lg px-2 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300" onChange={(e) => { if(e.target.value) { handleExport(e.target.value as any); e.target.value = ''; } }}>
            <option value="">Export...</option>
            <option value="txt">Export TXT</option>
            <option value="md">Export Markdown</option>
            <option value="json">Export JSON</option>
        </select>
                        </div>
                    )}
                    
                    {PLATFORMS.map(platform => {
                        const platKey = platform.toLowerCase() as keyof SocialSEOResult;
                        const isLoading = loading[platform];
                        const platError = error[platform];
                        const result = results[platKey];

                        if (!formData.platforms.includes(platform) && !isLoading && !result && !platError) return null;

                        return (
                            <Card key={platform} className="overflow-hidden">
                                <CardHeader className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 flex flex-row items-center justify-between py-3">
                                    <CardTitle className="text-lg flex items-center">
                                        {platform} Optimization
                                        {result && <span className="ml-3 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">Score: {(result as any).score || 0}</span>}
                                    </CardTitle>
                                    <div className="flex space-x-2">
                                        {result && (
                                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(result, platform)}>
                                                {copiedKey === platform ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    {isLoading ? (
                                        <div className="flex items-center justify-center p-8 text-gray-500">
                                            <Loader2 className="w-6 h-6 animate-spin mr-2" /> Generating {platform} strategy...
                                        </div>
                                    ) : platError ? (
                                        <div className="p-4 bg-red-50 text-red-700 rounded-lg">
                                            {platError}
                                            <Button variant="outline" size="sm" className="mt-2" onClick={() => handleRetry(platform)}>Retry</Button>
                                        </div>
                                    ) : result ? (
                                        <div className="space-y-4 text-sm">
                                            {Object.entries(result).map(([k, v]) => k !== 'score' ? (
                                                <div key={k}>
                                                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</h4>
                                                    <div className="mt-1 text-gray-700 dark:text-gray-300">
                                                        {Array.isArray(v) ? (
                                                            typeof v[0] === 'string' ? (
                                                                <ul className="list-disc pl-5">
                                                                    {v.map((item, i) => <li key={i}>{item}</li>)}
                                                                </ul>
                                                            ) : (
                                                                <pre className="whitespace-pre-wrap">{JSON.stringify(v, null, 2)}</pre>
                                                            )
                                                        ) : (
                                                            <p className="whitespace-pre-wrap">{String(v)}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : null)}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500">Select this platform and click Generate.</p>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
