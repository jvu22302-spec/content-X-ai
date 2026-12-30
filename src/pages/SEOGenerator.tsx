import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { SEOResult } from '../types';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';
import { Copy, Save, RefreshCw, CheckCircle, AlertTriangle, Loader2, Search } from 'lucide-react';

import { useTitle } from '../hooks/useTitle';
export function SEOGenerator() {
    useTitle('Content X AI | SEO Generator');
    const [searchParams] = useSearchParams();
    
    // Form State
    const [formData, setFormData] = useState({
        topic: searchParams.get('topic') || '',
        primaryKeyword: searchParams.get('keyword') || '',
        secondaryKeywords: '',
        targetAudience: '',
        searchIntent: 'Auto Detect',
        country: '',
        language: 'English',
        contentType: 'Blog Post',
        tone: 'Professional'
    });

    // UI State
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState<SEOResult | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'keywords' | 'structure' | 'faq' | 'recommendations'>('overview');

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
        
        if (!formData.topic || !formData.primaryKeyword) {
            setError('Topic and Primary Keyword are required.');
            return;
        }

        setError('');
        setLoading(true);
        setLoadingMessage('Analyzing your topic...');
        setResult(null);

        // Simulate step messages
        const msgs = ['Understanding search intent...', 'Building keyword strategy...', 'Creating SEO recommendations...'];
        let mIdx = 0;
        const msgInterval = setInterval(() => {
            if (mIdx < msgs.length) setLoadingMessage(msgs[mIdx++]);
        }, 3000);

        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate SEO package.');
            }

            // Cleanup potential markdown formatting if Gemini returned it inside a codeblock
            let resultData = data;
            if (typeof data === 'string') {
                try {
                    const cleaned = data.replace(/^```json/i, '').replace(/```$/, '').trim();
                    resultData = JSON.parse(cleaned);
                } catch(err) {
                    console.error("Parse error", err);
                    throw new Error("Received malformed data from AI.");
                }
            }

            setResult(resultData);
            
            // Save to history
            const history = loadFromLocalStorage<any[]>('contentxai_history', []);
            const newHistory = [{
                id: Date.now().toString(),
                type: 'seo',
                date: new Date().toISOString(),
                topic: formData.topic,
                keyword: formData.primaryKeyword,
                result: resultData
            }, ...history].slice(0, 50); // Keep last 50
            
            saveToLocalStorage('contentxai_history', newHistory);

        } catch (err: any) {
            setError(err.message || 'Something went wrong while generating your SEO package. Please try again.');
        } finally {
            clearInterval(msgInterval);
            setLoading(false);
        }
    };

    const handleSaveProject = () => {
        if (!result) return;
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const newProject = {
            id: Date.now().toString(),
            type: 'seo',
            createdAt: new Date().toISOString(),
            topic: formData.topic,
            keyword: formData.primaryKeyword,
            result
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };

    const ResultSection = ({ title, content, id }: { title: string, content: any, id: string }) => {
        const textContent = Array.isArray(content) 
            ? content.map(c => typeof c === 'string' ? c : (c.question ? `Q: ${c.question}\nA: ${c.answer}` : JSON.stringify(c))).join('\n\n')
            : String(content);

        return (
            <Card className="mb-6 overflow-hidden">
                <CardHeader className="bg-gray-50 dark:bg-gray-800/50 py-3 flex flex-row items-center justify-between border-b border-gray-100 dark:border-gray-800">
                    <CardTitle className="text-base">{title}</CardTitle>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleCopy(textContent, id)} className="h-8 text-xs px-2">
                            {copiedKey === id ? <CheckCircle className="w-4 h-4 mr-1 text-green-500" /> : <Copy className="w-4 h-4 mr-1" />}
                            {copiedKey === id ? 'Copied!' : 'Copy'}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-4 text-sm whitespace-pre-wrap leading-relaxed text-gray-700 dark:text-gray-300">
                    {Array.isArray(content) ? (
                        <ul className="list-disc pl-5 space-y-2">
                            {content.map((item, i) => (
                                <li key={i}>
                                    {typeof item === 'string' ? item : (
                                        item.question ? (
                                            <div>
                                                <strong>{item.question}</strong>
                                                <p className="mt-1 text-gray-600 dark:text-gray-400">{item.answer}</p>
                                            </div>
                                        ) : JSON.stringify(item)
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>{content}</p>
                    )}
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">AI SEO Generator</h1>
                    <p className="text-gray-500 dark:text-gray-400">Generate a complete SEO strategy for your content.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Form Sidebar */}
                <div className="lg:col-span-4 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Content Parameters</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleGenerate} className="space-y-4">
                                <Input label="Topic" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} required />
                                <Input label="Primary Keyword" value={formData.primaryKeyword} onChange={e => setFormData({...formData, primaryKeyword: e.target.value})} required />
                                <Input label="Secondary Keywords" placeholder="Comma separated" value={formData.secondaryKeywords} onChange={e => setFormData({...formData, secondaryKeywords: e.target.value})} />
                                <Input label="Target Audience" value={formData.targetAudience} onChange={e => setFormData({...formData, targetAudience: e.target.value})} />
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <Select label="Search Intent" value={formData.searchIntent} onChange={e => setFormData({...formData, searchIntent: e.target.value})} options={[
                                        {value: 'Auto Detect', label: 'Auto Detect'},
                                        {value: 'Informational', label: 'Informational'},
                                        {value: 'Commercial', label: 'Commercial'},
                                        {value: 'Transactional', label: 'Transactional'},
                                        {value: 'Navigational', label: 'Navigational'},
                                    ]} />
                                    <Input label="Country/Market" placeholder="e.g. US, UK, Global" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <Select label="Language" value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} options={[
                                        { value: 'English', label: 'English' }, { value: 'Urdu', label: 'Urdu' }, { value: 'Roman Urdu', label: 'Roman Urdu' }, { value: 'Arabic', label: 'Arabic' }, { value: 'Spanish', label: 'Spanish' }, { value: 'French', label: 'French' }, { value: 'German', label: 'German' }, { value: 'Custom', label: 'Custom' }
                                    ]} />
                                    <Select label="Content Type" value={formData.contentType} onChange={e => setFormData({...formData, contentType: e.target.value})} options={[
                                        { value: 'Blog Post', label: 'Blog Post' }, { value: 'Article', label: 'Article' }, { value: 'Product Description', label: 'Product Description' }, { value: 'Landing Page', label: 'Landing Page' }, { value: 'General Content', label: 'General Content' },
                                    ]} />
                                </div>
                                <Select label="Tone" value={formData.tone} onChange={e => setFormData({...formData, tone: e.target.value})} options={[
                                    { value: 'Professional', label: 'Professional' }, { value: 'Friendly', label: 'Friendly' }, { value: 'Casual', label: 'Casual' }, { value: 'Educational', label: 'Educational' }, { value: 'Persuasive', label: 'Persuasive' }, { value: 'Storytelling', label: 'Storytelling' }, { value: 'Expert', label: 'Expert' }, { value: 'Motivational', label: 'Motivational' },
                                ]} />

                                <Button type="submit" className="w-full mt-4" disabled={loading}>
                                    {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate SEO'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Results Area */}
                <div className="lg:col-span-8">
                    {loading && (
                        <Card className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 text-center bg-blue-50/30 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Creating your strategy</h3>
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
                        <Card className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 text-center border-dashed border-2">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <Search className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No content generated yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                                Enter your topic and keyword to generate a comprehensive SEO package.
                            </p>
                        </Card>
                    )}

                    {!loading && result && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <div className="flex space-x-1 overflow-x-auto pb-2 sm:pb-0">
                                    {[
                                        { id: 'overview', label: 'Overview' },
                                        { id: 'keywords', label: 'Keywords' },
                                        { id: 'structure', label: 'Structure' },
                                        { id: 'faq', label: 'FAQ' },
                                        { id: 'recommendations', label: 'Recommendations' },
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as any)}
                                            className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                                                activeTab === tab.id
                                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                                                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                                <Button variant="outline" size="sm" onClick={handleSaveProject} className="shrink-0 ml-4 hidden sm:flex">
                                    <Save className="w-4 h-4 mr-2" /> Save Project
                                </Button>
                            </div>

                            <div className="mt-4">
                                {activeTab === 'overview' && (
                                    <div className="space-y-6">
                                        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
                                            <CardContent className="p-6">
                                                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                                    <div>
                                                        <h3 className="text-blue-100 font-medium mb-1">AI SEO Score</h3>
                                                        <div className="flex items-end">
                                                            <span className="text-5xl font-bold">{result.seoScore}</span>
                                                            <span className="text-blue-200 ml-1 mb-1">/ 100</span>
                                                        </div>
                                                        <p className="text-blue-100 text-sm mt-2 max-w-md">
                                                            Optimization recommendations based on search intent, content structure, and semantic coverage.
                                                        </p>
                                                    </div>
                                                    <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm min-w-[200px]">
                                                        <div className="text-sm text-blue-100 mb-1">Search Intent</div>
                                                        <div className="font-semibold text-lg">{result.searchIntent}</div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <ResultSection title="Optimized Titles" id="titles" content={result.seoTitle} />
                                        <ResultSection title="Meta Description" id="meta" content={result.metaDescription} />
                                        <ResultSection title="URL Slug" id="slug" content={result.slug} />
                                    </div>
                                )}

                                {activeTab === 'keywords' && (
                                    <div className="space-y-6">
                                        <ResultSection title="Primary Keyword" id="primaryKw" content={result.primaryKeyword} />
                                        <ResultSection title="Secondary Keywords" id="secondaryKw" content={result.secondaryKeywords} />
                                        <ResultSection title="Long-Tail Keywords" id="longtailKw" content={result.longTailKeywords} />
                                        <ResultSection title="Semantically Related Keywords" id="relatedKw" content={result.relatedKeywords} />
                                    </div>
                                )}

                                {activeTab === 'structure' && (
                                    <div className="space-y-6">
                                        <ResultSection title="Recommended H1" id="h1" content={result.h1} />
                                        <ResultSection title="H2 Headings" id="h2" content={result.h2Suggestions} />
                                        <ResultSection title="H3 Sub-headings" id="h3" content={result.h3Suggestions} />
                                        <ResultSection title="Content Outline" id="outline" content={result.contentOutline} />
                                    </div>
                                )}

                                {activeTab === 'faq' && (
                                    <div className="space-y-6">
                                        <ResultSection title="SEO-Focused FAQs" id="faqs" content={result.faq} />
                                        <ResultSection title="Featured Snippet Opportunities" id="snippets" content={result.featuredSnippetOpportunities} />
                                    </div>
                                )}

                                {activeTab === 'recommendations' && (
                                    <div className="space-y-6">
                                        <ResultSection title="Semantic Topics to Cover" id="semantic" content={result.semanticTopics} />
                                        <ResultSection title="Content Angles" id="angles" content={result.contentAngles} />
                                        <ResultSection title="Internal Linking Ideas" id="internalLinks" content={result.internalLinkIdeas} />
                                        <ResultSection title="External References" id="externalLinks" content={result.externalReferenceIdeas} />
                                        <ResultSection title="Image Alt Text Ideas" id="altText" content={result.imageAltText} />
                                        <ResultSection title="Calls to Action (CTA)" id="ctas" content={result.ctaSuggestions} />
                                    </div>
                                )}
                                
                                <div className="pt-4 sm:hidden">
                                    <Button variant="outline" className="w-full" onClick={handleSaveProject}>
                                        <Save className="w-4 h-4 mr-2" /> Save Project
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
