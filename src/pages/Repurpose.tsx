
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loader2, Copy, CheckCircle, Save } from 'lucide-react';
import { saveToLocalStorage, loadFromLocalStorage } from '../storage/local';

import { useTitle } from '../hooks/useTitle';
export function Repurpose() {
    useTitle('Content X AI | Content Repurposer');
    const [source, setSource] = useState('');
    const [platform, setPlatform] = useState('LinkedIn');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState('');
    const [copied, setCopied] = useState(false);

    
    
    const handleSaveProject = () => {
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const newProject = {
            id: Date.now().toString(),
            type: 'repurpose',
            topic: 'Repurposed Content',
            createdAt: new Date().toISOString(),
            result: { [platform.toLowerCase()]: result }
        };
        saveToLocalStorage('contentxai_projects', [newProject, ...projects]);
        alert('Project saved successfully!');
    };
    
    const handleSave = () => {
        if (!result) return;
        const history = loadFromLocalStorage('contentxai_history', []);
        history.unshift({
            id: Date.now().toString(),
            type: 'repurpose',
            date: new Date().toISOString(),
            topic: 'Repurposed Content',
            result: { [platform.toLowerCase()]: result }
        });
        saveToLocalStorage('contentxai_history', history);
        alert('Saved to local history!');
    };

    const handleGenerate = async () => {
        if (!source) return;
        setLoading(true);
        try {
            const response = await fetch('/.netlify/functions/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ operation: 'repurpose-platform', input: { source, platform } })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            
            let parsed = data.repurposedContent || data;
            if (typeof data === 'string') {
                try {
                    parsed = JSON.parse(data.replace(/^```json/i, '').replace(/```$/, '').trim()).repurposedContent;
                } catch(e) {}
            }
            setResult(typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2));
        } catch (err: any) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Content Repurposer</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader><CardTitle>Source Content</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <textarea className="w-full h-64 p-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700" value={source} onChange={e => setSource(e.target.value)} placeholder="Paste your blog post, script, or text here..." />
                        <div>
                            <label className="text-sm font-medium">Target Platform</label>
                            <select className="w-full mt-1 p-2 border rounded-lg dark:bg-gray-800" value={platform} onChange={e => setPlatform(e.target.value)}>
                                {['YouTube', 'Instagram', 'TikTok', 'Facebook', 'LinkedIn', 'X', 'Pinterest'].map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <Button className="w-full" onClick={handleGenerate} disabled={loading || !source}>{loading ? <Loader2 className="animate-spin mr-2" /> : 'Repurpose Content'}</Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row justify-between items-center">
                        <CardTitle>Result</CardTitle>
                        
                        {result && (
                            <div className="space-x-2">
                                <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
                                    {copied ? <CheckCircle className="w-4 h-4 text-green-500 mr-2" /> : <Copy className="w-4 h-4 mr-2" />} Copy
                                </Button>
                                <Button variant="outline" size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save History</Button> <Button variant="outline" size="sm" onClick={handleSaveProject}><Save className="w-4 h-4 mr-2" /> Save Project</Button>
                            </div>
                        )}

                    </CardHeader>
                    <CardContent>
                        {loading ? <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div> :
                         result ? <textarea className="w-full h-64 p-3 border rounded-lg dark:bg-gray-800" value={result} onChange={e => setResult(e.target.value)} /> :
                         <p className="text-gray-500">Output will appear here.</p>}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
