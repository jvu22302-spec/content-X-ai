
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Loader2, Save, Copy, CheckCircle } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';

import { useTitle } from '../hooks/useTitle';
export function HashtagsKeywords() {
    useTitle('Content X AI | Hashtags & Keywords');
    const [mode, setMode] = useState<'hashtags' | 'keywords'>('hashtags');
    const [formData, setFormData] = useState({ topic: '', keyword: '', platform: 'Instagram', niche: '', amount: '10' });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [copied, setCopied] = useState(false);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ operation: mode, input: formData })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            
            let parsed = data;
            if (typeof data === 'string') {
                try {
                    parsed = JSON.parse(data.replace(/^```json/i, '').replace(/```$/, '').trim());
                } catch(e) {}
            }
            setResult(parsed);
        } catch (err: any) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    
    const handleSaveProject = () => {
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const newProject = {
            id: Date.now().toString(),
            type: ''+mode+'',
            topic: formData.topic,
            createdAt: new Date().toISOString(),
            result: result
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };
    
    const handleSave = () => {
        if (!result) return;
        const history = loadFromLocalStorage<any[]>('contentxai_history', []);
        history.unshift({
            id: Date.now().toString(), type: mode, date: new Date().toISOString(), topic: formData.topic, result
        });
        saveToLocalStorage('contentxai_history', history);
        alert('Saved!');
    };

    
    const handleCopy = () => {
        let text = '';
        if (mode === 'hashtags') {
            if (result.recommendedSet) text += 'Recommended:\n' + result.recommendedSet.join(' ') + '\n\n';
            if (result.groups) {
                result.groups.forEach((g: any) => {
                    text += g.groupName + ':\n' + g.hashtags.join(' ') + '\n\n';
                });
            }
        } else {
            if (result.primaryKeywords) text += 'Primary:\n' + result.primaryKeywords.join(', ') + '\n\n';
            if (result.secondaryKeywords) text += 'Secondary:\n' + result.secondaryKeywords.join(', ') + '\n\n';
            if (result.longTailKeywords) text += 'Long Tail:\n' + result.longTailKeywords.join(', ') + '\n\n';
            if (result.categorizedKeywords) {
                result.categorizedKeywords.forEach((c: any) => {
                    text += c.category + ':\n';
                    c.keywords.forEach((k: any) => text += `- ${k.term} (${k.relevance}, ${k.intent})\n`);
                    text += '\n';
                });
            }
        }
        navigator.clipboard.writeText(text.trim() || JSON.stringify(result, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const renderResult = () => {
        if (mode === 'hashtags') {
            return (
                <div className="space-y-4">
                    {result.recommendedSet && (
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">Recommended Set</h4>
                            <p className="text-gray-700 dark:text-gray-300">{result.recommendedSet.join(' ')}</p>
                        </div>
                    )}
                    {result.groups && result.groups.map((g: any, i: number) => (
                        <div key={i}>
                            <h4 className="font-semibold text-gray-900 dark:text-white">{g.groupName}</h4>
                            <p className="text-gray-700 dark:text-gray-300">{g.hashtags.join(' ')}</p>
                        </div>
                    ))}
                </div>
            );
        } else {
            return (
                <div className="space-y-4">
                    {result.primaryKeywords && (
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">Primary Keywords</h4>
                            <p className="text-gray-700 dark:text-gray-300">{result.primaryKeywords.join(', ')}</p>
                        </div>
                    )}
                    {result.secondaryKeywords && (
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">Secondary Keywords</h4>
                            <p className="text-gray-700 dark:text-gray-300">{result.secondaryKeywords.join(', ')}</p>
                        </div>
                    )}
                    {result.longTailKeywords && (
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">Long Tail Keywords</h4>
                            <p className="text-gray-700 dark:text-gray-300">{result.longTailKeywords.join(', ')}</p>
                        </div>
                    )}
                    {result.categorizedKeywords && result.categorizedKeywords.map((c: any, i: number) => (
                        <div key={i}>
                            <h4 className="font-semibold text-gray-900 dark:text-white mt-2">{c.category}</h4>
                            <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300">
                                {c.keywords.map((k: any, j: number) => (
                                    <li key={j}>{k.term} <span className="text-xs text-gray-500">({k.relevance}, {k.intent})</span></li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            );
        }
    };


    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Hashtags & Keywords</h2>
            <div className="flex space-x-2">
                <Button variant={mode === 'hashtags' ? 'default' : 'outline'} onClick={() => { setMode('hashtags'); setResult(null); }}>Hashtag Generator</Button>
                <Button variant={mode === 'keywords' ? 'default' : 'outline'} onClick={() => { setMode('keywords'); setResult(null); }}>Keyword Generator</Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle>{mode === 'hashtags' ? 'Generate Hashtags' : 'Generate Keywords'}</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div><label className="text-sm font-medium">Topic *</label><Input required value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} /></div>
                            {mode === 'hashtags' && <div><label className="text-sm font-medium">Platform</label><Input value={formData.platform} onChange={e => setFormData({...formData, platform: e.target.value})} /></div>}
                            <div><label className="text-sm font-medium">Niche/Target Audience</label><Input value={formData.niche} onChange={e => setFormData({...formData, niche: e.target.value})} /></div>
                            {mode === 'hashtags' && <div><label className="text-sm font-medium">Amount</label><Input type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} /></div>}
                            <Button type="submit" className="w-full" disabled={loading}>{loading ? <Loader2 className="animate-spin mr-2" /> : 'Generate'}</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row justify-between items-center">
                        <CardTitle>Results</CardTitle>
                        {result && (
                            <div className="space-x-2">
                                <Button variant="outline" size="sm" onClick={handleCopy}>{copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4 mr-2" />} Copy All</Button>
                                <Button variant="outline" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save History</Button> <Button variant="outline" size="sm" onClick={handleSaveProject}><Save className="w-4 h-4 mr-2" /> Save Project</Button>
                            </div>
                        )}
                    </CardHeader>
                    <CardContent>
                        {loading ? <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500" /></div> :
                         result ? renderResult() :
                         <p className="text-gray-500">Fill out the form to generate suggestions.</p>}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
