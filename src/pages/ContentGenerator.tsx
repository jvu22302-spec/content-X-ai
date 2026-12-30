import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { ContentResult } from '../types';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';
import { Copy, Save, CheckCircle, AlertTriangle, Loader2, FileText, RefreshCw, PenLine, FileVideo } from 'lucide-react';

import { useTitle } from '../hooks/useTitle';
export function ContentGenerator() {
    useTitle('Content X AI | Content Generator');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        topic: searchParams.get('topic') || '',
        primaryKeyword: searchParams.get('keyword') || '',
        secondaryKeywords: '',
        targetAudience: '',
        contentGoal: 'Inform',
        contentType: 'Blog Post',
        language: 'English',
        tone: 'Professional',
        contentLength: 'Medium',
        cta: ''
    });

    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState<ContentResult | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'editor' | 'structured' | 'analysis'>('editor');
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState('');
    const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);

    const handleRegenerateSection = async (sectionName: string, currentText: string, path: string | (string | number)[]) => {
        setRegeneratingSection(sectionName);
        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    operation: 'regenerate-section',
                    input: {
                        topic: formData.topic,
                        sectionName,
                        currentText,
                        context: result?.title
                    }
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            
            let rewrittenText = data.rewrittenText;
            if (typeof data === 'string') {
                try {
                    const cleaned = data.replace(/^```json/i, '').replace(/```$/, '').trim();
                    const p = JSON.parse(cleaned);
                    rewrittenText = p.rewrittenText;
                } catch(e) {}
            }

            if (!rewrittenText) throw new Error("Could not parse result.");

            const newResult = { ...result! };
            if (Array.isArray(path)) {
                (newResult as any)[path[0]][path[1]][path[2]] = rewrittenText;
            } else {
                (newResult as any)[path] = rewrittenText;
            }
            
            let full = `${newResult.title}\n\n${newResult.intro}\n\n`;
            (newResult.sections || []).forEach(s => {
                full += `${s.heading}\n${s.content}\n\n`;
            });
            full += `${newResult.conclusion}\n\n${newResult.cta}`;
            
            newResult.fullContent = full.trim();
            setResult(newResult);
            setEditedContent(full.trim());
        } catch(err: any) {
            alert('Failed to regenerate: ' + err.message);
        } finally {
            setRegeneratingSection(null);
        }
    };

    const handleCopy = (text: string, key: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 2000);
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    };

    const handleGenerate = async (e?: React.FormEvent, specificOperation: string = 'content') => {
        if (e) e.preventDefault();
        
        if (!formData.topic) {
            setError('Topic is required.');
            return;
        }

        setError('');
        setLoading(true);
        setIsEditing(false);
        setLoadingMessage('Understanding your topic...');

        const msgs = ['Planning the content...', 'Writing the first draft...', 'Polishing the final result...'];
        let mIdx = 0;
        const msgInterval = setInterval(() => {
            if (mIdx < msgs.length) setLoadingMessage(msgs[mIdx++]);
        }, 3000);

        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    operation: 'content',
                    input: formData
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate content.');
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
            setEditedContent(resultData.fullContent || '');
            
            // Save to history
            const history = loadFromLocalStorage<any[]>('contentxai_history', []);
            const newHistory = [{
                id: Date.now().toString(),
                type: 'content',
                date: new Date().toISOString(),
                topic: formData.topic,
                keyword: formData.primaryKeyword,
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
            type: 'content',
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
        
        // Ensure we save the edited content if modified
        const projectResult = { ...result, fullContent: editedContent };

        const newProject = {
            id: Date.now().toString(),
            type: 'content',
            createdAt: new Date().toISOString(),
            topic: formData.topic,
            keyword: formData.primaryKeyword,
            result: projectResult
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };

    const handleConvertToScript = () => {
        const params = new URLSearchParams({ 
            topic: formData.topic,
            coreIdea: result?.title || formData.topic
        });
        navigate(`/scripts?${params.toString()}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">AI Content Generator</h1>
                    <p className="text-gray-500 dark:text-gray-400">Create high-quality content tailored to your audience, platform and goal.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Form Sidebar */}
                <div className="lg:col-span-4 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Content Setup</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={(e) => handleGenerate(e)} className="space-y-4">
                                <Input label="Topic" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} required />
                                <Input label="Primary Keyword" value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} />
                                <Input label="Secondary Keywords" value={formData.secondaryKeywords} onChange={e => setFormData({...formData, secondaryKeywords: e.target.value})} />
                                
                                <Select label="Content Goal" value={formData.contentGoal} onChange={e => setFormData({...formData, contentGoal: e.target.value})} options={[
                                    {value: 'Inform', label: 'Inform'}, {value: 'Educate', label: 'Educate'}, {value: 'Engage', label: 'Engage'}, {value: 'Persuade', label: 'Persuade'}, {value: 'Convert', label: 'Convert'}, {value: 'Promote', label: 'Promote'}, {value: 'Build Authority', label: 'Build Authority'}, {value: 'Generate Leads', label: 'Generate Leads'}, {value: 'Increase Awareness', label: 'Increase Awareness'}
                                ]} />

                                <Select label="Content Type" value={formData.contentType} onChange={e => setFormData({...formData, contentType: e.target.value})} options={[
                                    {value: 'Blog Post', label: 'Blog Post'}, {value: 'Article', label: 'Article'}, {value: 'Listicle', label: 'Listicle'}, {value: 'How-To Guide', label: 'How-To Guide'}, {value: 'News-Style Article', label: 'News-Style Article'}, {value: 'Product Description', label: 'Product Description'}, {value: 'Product Review', label: 'Product Review'}, {value: 'Landing Page', label: 'Landing Page'}, {value: 'Website Copy', label: 'Website Copy'}, {value: 'Ad Copy', label: 'Ad Copy'}, {value: 'Email Copy', label: 'Email Copy'}, {value: 'Social Post', label: 'Social Post'}, {value: 'FAQ', label: 'FAQ'}, {value: 'Case Study', label: 'Case Study'}, {value: 'Tutorial', label: 'Tutorial'}, {value: 'General Content', label: 'General Content'}
                                ]} />

                                <div className="grid grid-cols-2 gap-4">
                                    <Select label="Language" value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} options={[
                                        { value: 'English', label: 'English' }, { value: 'Urdu', label: 'Urdu' }, { value: 'Roman Urdu', label: 'Roman Urdu' }, { value: 'Arabic', label: 'Arabic' }, { value: 'Spanish', label: 'Spanish' }, { value: 'French', label: 'French' }, { value: 'German', label: 'German' }, { value: 'Custom', label: 'Custom' }
                                    ]} />
                                    <Select label="Content Length" value={formData.contentLength} onChange={e => setFormData({...formData, contentLength: e.target.value})} options={[
                                        { value: 'Short', label: 'Short' }, { value: 'Medium', label: 'Medium' }, { value: 'Long', label: 'Long' }, { value: 'Custom', label: 'Custom' }
                                    ]} />
                                </div>
                                {formData.contentLength === 'Custom' && (
                                    <Input label="Custom Length" placeholder="e.g. 500 words" onChange={e => setFormData({...formData, contentLength: e.target.value})} />
                                )}

                                <Select label="Tone" value={formData.tone} onChange={e => setFormData({...formData, tone: e.target.value})} options={[
                                    { value: 'Professional', label: 'Professional' }, { value: 'Friendly', label: 'Friendly' }, { value: 'Casual', label: 'Casual' }, { value: 'Educational', label: 'Educational' }, { value: 'Persuasive', label: 'Persuasive' }, { value: 'Expert', label: 'Expert' }, { value: 'Storytelling', label: 'Storytelling' }, { value: 'Motivational', label: 'Motivational' }, { value: 'Conversational', label: 'Conversational' }, { value: 'Bold', label: 'Bold' }
                                ]} />

                                <Input label="Target Audience" value={formData.targetAudience} onChange={e => setFormData({...formData, targetAudience: e.target.value})} />
                                <Input label="Call To Action (CTA)" value={formData.cta} onChange={e => setFormData({...formData, cta: e.target.value})} />

                                <Button type="submit" className="w-full mt-4" disabled={loading}>
                                    {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate Content'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Results Area */}
                <div className="lg:col-span-8">
                    {loading && (
                        <Card className="h-full min-h-[500px] flex flex-col items-center justify-center p-8 text-center bg-blue-50/30 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Creating content</h3>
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
                                <FileText className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No content generated yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                                Enter your topic and requirements to generate high-quality content.
                            </p>
                        </Card>
                    )}

                    {!loading && result && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex space-x-2">
                                    <button onClick={() => setActiveTab('editor')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'editor' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>Content Editor</button>
                                    <button onClick={() => setActiveTab('structured')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'structured' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>Structured</button>
                                    <button onClick={() => setActiveTab('analysis')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'analysis' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>AI Analysis</button>
                                </div>
                                <div className="flex flex-wrap space-x-2 gap-y-2">
                                    <Button variant="outline" size="sm" onClick={handleConvertToScript}>
                                        <FileVideo className="w-4 h-4 mr-2" /> Convert to Script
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

                            {activeTab === 'editor' && (
                                <Card className="overflow-hidden flex flex-col min-h-[600px]">
                                    <CardHeader className="bg-gray-50 dark:bg-gray-800/50 py-3 border-b border-gray-200 dark:border-gray-800 flex flex-row items-center justify-between">
                                        <div className="font-medium text-gray-700 dark:text-gray-300 flex items-center">
                                            {isEditing ? 'Editing Mode' : 'Preview Mode'}
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            {isEditing ? (
                                                <>
                                                    <Button variant="ghost" size="sm" onClick={() => { setIsEditing(false); setEditedContent(result.fullContent || ''); }}>Cancel</Button>
                                                    <Button variant="primary" size="sm" onClick={() => { setIsEditing(false); setResult({...result, fullContent: editedContent}); }}>Save Changes</Button>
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

                            {activeTab === 'structured' && (
                                <div className="space-y-4">
                                    <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg border border-blue-100 dark:border-blue-900/30 text-sm text-blue-800 dark:text-blue-300">
                                        Use this view to regenerate specific sections of your content without changing the rest.
                                    </div>

                                    {[
                                        { id: 'intro', label: 'Introduction', text: result.intro, path: 'intro' },
                                        ...(result.sections || []).map((s, i) => ({
                                            id: `section-${i}`, label: s.heading, text: s.content, path: ['sections', i, 'content']
                                        })),
                                        { id: 'conclusion', label: 'Conclusion', text: result.conclusion, path: 'conclusion' },
                                        { id: 'cta', label: 'Call to Action', text: result.cta, path: 'cta' },
                                    ].map(section => section.text ? (
                                        <Card key={section.id}>
                                            <CardHeader className="py-3 px-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 flex flex-row items-center justify-between">
                                                <CardTitle className="text-sm font-medium">{section.label}</CardTitle>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    disabled={regeneratingSection === section.id}
                                                    onClick={() => handleRegenerateSection(section.id, section.text, section.path as any)}
                                                >
                                                    {regeneratingSection === section.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                                                    Regenerate
                                                </Button>
                                            </CardHeader>
                                            <CardContent className="p-4 text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                                                {section.text}
                                            </CardContent>
                                        </Card>
                                    ) : null)}
                                </div>
                            )}

                            {activeTab === 'analysis' && (
                                <div className="space-y-4">
                                    <Card>
                                        <CardHeader><CardTitle>AI Content Analysis</CardTitle></CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                                                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                                                    <div className="text-sm text-gray-500 mb-1">Estimated Word Count</div>
                                                    <div className="font-semibold text-lg">{result.wordCount} words</div>
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                {Object.entries(result.analysis || {}).map(([k, v]) => (
                                                    <div key={k} className="border-b border-gray-100 dark:border-gray-800 pb-3 last:border-0">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white capitalize mb-1">
                                                            {k.replace(/([A-Z])/g, ' $1').trim()}
                                                        </div>
                                                        <div className="text-sm text-gray-600 dark:text-gray-400">{String(v)}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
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
