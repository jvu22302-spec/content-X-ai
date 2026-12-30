import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { ScriptResult } from '../types';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';
import { Copy, Save, CheckCircle, AlertTriangle, Loader2, FileVideo, RefreshCw, PenLine, FileText } from 'lucide-react';

import { useTitle } from '../hooks/useTitle';
export function ScriptGenerator() {
    useTitle('Content X AI | Script Generator');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        topic: searchParams.get('topic') || '',
        coreIdea: '',
        platform: 'YouTube',
        videoType: 'Educational',
        videoDuration: '60 seconds',
        targetAudience: '',
        language: 'English',
        tone: 'Professional',
        goal: 'Engage',
        cta: ''
    });

    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState<ScriptResult | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'script' | 'hooks' | 'cta'>('script');
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState('');

    const handleCopy = (text: string, key: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 2000);
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    };

    const handleGenerate = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        
        if (!formData.topic && !formData.coreIdea) {
            setError('Topic or Core Idea is required.');
            return;
        }

        setError('');
        setLoading(true);
        setIsEditing(false);
        setLoadingMessage('Understanding your idea...');

        const msgs = ['Building the hook...', 'Structuring the script...', 'Adding scene direction...', 'Polishing the final script...'];
        let mIdx = 0;
        const msgInterval = setInterval(() => {
            if (mIdx < msgs.length) setLoadingMessage(msgs[mIdx++]);
        }, 3000);

        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    operation: 'script',
                    input: formData
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate script.');
            }

            let resultData = data;
            if (typeof data === 'string') {
                try {
                    const cleaned = data.replace(/^```json/i, '').replace(/```$/, '').trim();
                    resultData = JSON.parse(cleaned);
                } catch(err) {
                    throw new Error("Received malformed data from AI.");
                }
            }

            setResult(resultData);
            setEditedContent(resultData.fullScript || '');
            
            const history = loadFromLocalStorage<any[]>('contentxai_history', []);
            const newHistory = [{
                id: Date.now().toString(),
                type: 'script',
                date: new Date().toISOString(),
                topic: formData.topic || formData.coreIdea,
                preview: resultData.title,
                result: resultData
            }, ...history].slice(0, 50);
            
            saveToLocalStorage('contentxai_history', newHistory);

        } catch (err: any) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            clearInterval(msgInterval);
            setLoading(false);
        }
    };

    
    const handleSaveDraft = () => {
        const drafts = loadFromLocalStorage<any[]>('contentxai_drafts', []);
        const newDraft = {
            id: Date.now().toString(),
            type: 'script',
            topic: formData.topic || 'Untitled Draft',
            createdAt: new Date().toISOString(),
            formData,
            result,
            editedContent
        };
        saveToLocalStorage('contentxai_drafts', [newDraft, ...drafts]);
        alert('Draft saved successfully!');
    };
    
    const handleSaveProject = () => {
        if (!result) return;
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        
        const projectResult = { ...result, fullScript: editedContent };

        const newProject = {
            id: Date.now().toString(),
            type: 'script',
            createdAt: new Date().toISOString(),
            topic: formData.topic || formData.coreIdea,
            result: projectResult
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };

    const handleConvertToArticle = () => {
        const params = new URLSearchParams({ 
            topic: formData.topic || formData.coreIdea,
        });
        navigate(`/content?${params.toString()}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">AI Script Generator</h1>
                    <p className="text-gray-500 dark:text-gray-400">Turn any idea into a platform-ready video script.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Script Setup</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleGenerate} className="space-y-4">
                                <Input label="Topic" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g. How to tie a tie" />
                                <Input label="Core Idea" value={formData.coreIdea} onChange={e => setFormData({...formData, coreIdea: e.target.value})} placeholder="Main thesis or angle" />
                                
                                <Select label="Platform" value={formData.platform} onChange={e => setFormData({...formData, platform: e.target.value})} options={[
                                    {value: 'YouTube', label: 'YouTube'}, {value: 'YouTube Shorts', label: 'YouTube Shorts'}, {value: 'TikTok', label: 'TikTok'}, {value: 'Instagram Reels', label: 'Instagram Reels'}, {value: 'Facebook Reels', label: 'Facebook Reels'}
                                ]} />

                                <Select label="Video Type" value={formData.videoType} onChange={e => setFormData({...formData, videoType: e.target.value})} options={[
                                    {value: 'Educational', label: 'Educational'}, {value: 'Tutorial', label: 'Tutorial'}, {value: 'Explainer', label: 'Explainer'}, {value: 'Review', label: 'Review'}, {value: 'Storytelling', label: 'Storytelling'}, {value: 'Commentary', label: 'Commentary'}, {value: 'Listicle', label: 'Listicle'}, {value: 'Product Promotion', label: 'Product Promotion'}, {value: 'Personal Story', label: 'Personal Story'}, {value: 'Motivational', label: 'Motivational'}, {value: 'News/Update', label: 'News/Update'}, {value: 'Entertainment', label: 'Entertainment'}, {value: 'How-To', label: 'How-To'}
                                ]} />

                                <div className="grid grid-cols-2 gap-4">
                                    <Select label="Language" value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} options={[
                                        { value: 'English', label: 'English' }, { value: 'Urdu', label: 'Urdu' }, { value: 'Spanish', label: 'Spanish' }, { value: 'French', label: 'French' }, { value: 'German', label: 'German' }
                                    ]} />
                                    <Select label="Duration" value={formData.videoDuration} onChange={e => setFormData({...formData, videoDuration: e.target.value})} options={[
                                        { value: '15 seconds', label: '15s' }, { value: '30 seconds', label: '30s' }, { value: '45 seconds', label: '45s' }, { value: '60 seconds', label: '60s' }, { value: '90 seconds', label: '90s' }, { value: '2 minutes', label: '2m' }, { value: '3 minutes', label: '3m' }, { value: '5 minutes', label: '5m' }, { value: '10 minutes', label: '10m' }, { value: '15 minutes', label: '15m' }, { value: 'Custom', label: 'Custom' }
                                    ]} />
                                </div>
                                {formData.videoDuration === 'Custom' && (
                                    <Input label="Custom Duration" placeholder="e.g. 7 minutes" onChange={e => setFormData({...formData, videoDuration: e.target.value})} />
                                )}

                                <Select label="Tone" value={formData.tone} onChange={e => setFormData({...formData, tone: e.target.value})} options={[
                                    { value: 'Professional', label: 'Professional' }, { value: 'Friendly', label: 'Friendly' }, { value: 'Casual', label: 'Casual' }, { value: 'Educational', label: 'Educational' }, { value: 'Persuasive', label: 'Persuasive' }, { value: 'Storytelling', label: 'Storytelling' }, { value: 'Motivational', label: 'Motivational' }
                                ]} />

                                <Input label="Target Audience" value={formData.targetAudience} onChange={e => setFormData({...formData, targetAudience: e.target.value})} />
                                <Input label="Goal" value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value})} placeholder="e.g. Subscribe, Buy" />
                                <Input label="Call To Action Target" value={formData.cta} onChange={e => setFormData({...formData, cta: e.target.value})} placeholder="e.g. Link in bio" />

                                <Button type="submit" className="w-full mt-4" disabled={loading}>
                                    {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate Script'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-8">
                    {loading && (
                        <Card className="h-full min-h-[500px] flex flex-col items-center justify-center p-8 text-center bg-blue-50/30 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Creating script</h3>
                            <p className="text-gray-500 dark:text-gray-400">{loadingMessage}</p>
                        </Card>
                    )}

                    {!loading && error && (
                        <Card className="bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30">
                            <CardContent className="p-6 flex items-start">
                                <AlertTriangle className="w-6 h-6 text-red-500 mr-3 shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-base font-medium text-red-800 dark:text-red-400 mb-1">Generation Failed</h3>
                                    <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {!loading && !result && !error && (
                        <Card className="h-full min-h-[500px] flex flex-col items-center justify-center p-8 text-center border-dashed border-2">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <FileVideo className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No script generated yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                                Enter your idea and requirements to generate a complete video script with production notes.
                            </p>
                        </Card>
                    )}

                    {!loading && result && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <div className="flex space-x-2">
                                    <button onClick={() => setActiveTab('script')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'script' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>Full Script</button>
                                    <button onClick={() => setActiveTab('hooks')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'hooks' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>Hooks</button>
                                    <button onClick={() => setActiveTab('cta')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'cta' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>CTA Options</button>
                                </div>
                                <div className="flex flex-wrap space-x-2 gap-y-2">
                                    <Button variant="outline" size="sm" onClick={handleConvertToArticle}>
                                        <FileText className="w-4 h-4 mr-2" /> Convert to Article
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleCopy(editedContent, 'full')} className="hidden sm:flex">
                                        {copiedKey === 'full' ? <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />} Copy
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={handleSaveDraft} className="hidden sm:flex mr-2">Save Draft</Button>
<Button variant="outline" size="sm" onClick={handleSaveProject} className="hidden sm:flex">
                                        <Save className="w-4 h-4 mr-2" /> Save Project
                                    </Button>
                                </div>
                            </div>

                            {activeTab === 'script' && (
                                <Card className="overflow-hidden flex flex-col min-h-[600px]">
                                    <CardHeader className="bg-gray-50 dark:bg-gray-800/50 py-3 border-b border-gray-200 dark:border-gray-800 flex flex-row items-center justify-between">
                                        <div className="font-medium text-gray-700 dark:text-gray-300 flex items-center">
                                            {isEditing ? 'Editing Mode' : 'Preview Mode'}
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            {isEditing ? (
                                                <>
                                                    <Button variant="ghost" size="sm" onClick={() => { setIsEditing(false); setEditedContent(result.fullScript || ''); }}>Cancel</Button>
                                                    <Button variant="primary" size="sm" onClick={() => { setIsEditing(false); setResult({...result, fullScript: editedContent}); }}>Save Changes</Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button variant="ghost" size="sm" onClick={() => handleGenerate()}><RefreshCw className="w-4 h-4 mr-2" /> Regenerate</Button>
                                                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}><PenLine className="w-4 h-4 mr-2" /> Edit</Button>
                                                </>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <div className="flex-1 p-0 flex flex-col">
                                        {isEditing ? (
                                            <textarea 
                                                className="flex-1 w-full p-6 bg-transparent border-0 focus:ring-0 resize-none font-sans text-gray-800 dark:text-gray-200"
                                                value={editedContent}
                                                onChange={(e) => setEditedContent(e.target.value)}
                                            />
                                        ) : (
                                            <div className="flex-1 p-6 overflow-y-auto font-sans prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                                                {editedContent}
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            )}

                            {activeTab === 'hooks' && (
                                <div className="space-y-4">
                                    {(result.hookOptions || []).map((hook, i) => (
                                        <Card key={i}>
                                            <CardContent className="p-4 flex items-start justify-between group">
                                                <div>
                                                    <div className="text-xs font-semibold text-gray-400 mb-1">OPTION {i + 1}</div>
                                                    <div className="text-gray-900 dark:text-white font-medium">{hook}</div>
                                                </div>
                                                <Button variant="ghost" size="sm" onClick={() => handleCopy(hook, `hook-${i}`)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {copiedKey === `hook-${i}` ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'cta' && (
                                <div className="space-y-4">
                                    {(result.ctaOptions || []).map((ctaOpt, i) => (
                                        <Card key={i}>
                                            <CardContent className="p-4 flex items-start justify-between group">
                                                <div>
                                                    <div className="text-xs font-semibold text-gray-400 mb-1">OPTION {i + 1}</div>
                                                    <div className="text-gray-900 dark:text-white font-medium">{ctaOpt}</div>
                                                </div>
                                                <Button variant="ghost" size="sm" onClick={() => handleCopy(ctaOpt, `cta-${i}`)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {copiedKey === `cta-${i}` ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-2 sm:hidden pt-4">
                                <Button variant="outline" className="flex-1" onClick={() => handleCopy(editedContent, 'full-mobile')}>
                                    {copiedKey === 'full-mobile' ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />} Copy
                                </Button>
                                <Button variant="primary" className="flex-1" onClick={handleSaveProject}>
                                    <Save className="w-4 h-4 mr-2" /> Save
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
