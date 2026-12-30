
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Trash2, Copy, Search, Edit2 } from 'lucide-react';
import { loadFromLocalStorage, saveToLocalStorage } from '../storage/local';

import { useTitle } from '../hooks/useTitle';
export function Projects() {
    useTitle('Content X AI | Projects');
    const [projects, setProjects] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        setProjects(loadFromLocalStorage<any[]>('contentxai_projects', []));
    }, []);

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            const newProjects = projects.filter(p => p.id !== id);
            setProjects(newProjects);
            saveToLocalStorage('contentxai_projects', newProjects);
        }
    };
    
    const handleRename = (id: string, currentName: string) => {
        const newName = window.prompt('Rename project:', currentName);
        if (newName && newName.trim().length > 0) {
            const newProjects = projects.map(p => p.id === id ? { ...p, topic: newName.trim() } : p);
            setProjects(newProjects);
            saveToLocalStorage('contentxai_projects', newProjects);
        }
    };

    const handleDuplicate = (project: any) => {
        const newProject = {
            ...project,
            id: Date.now().toString(),
            topic: `${project.topic} (Copy)`,
            createdAt: new Date().toISOString()
        };
        const newProjects = [newProject, ...projects];
        setProjects(newProjects);
        saveToLocalStorage('contentxai_projects', newProjects);
    };

    const filteredProjects = projects.filter(p => {
        return p.topic?.toLowerCase().includes(searchTerm.toLowerCase()) || 
               p.keyword?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               p.type?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold dark:text-white">Saved Projects</h2>
                    <p className="text-gray-500">Your saved workspaces and generated content.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input 
                            placeholder="Search projects..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    {filteredProjects.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No projects found.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredProjects.map(project => (
                                <Card key={project.id} className="overflow-hidden hover:shadow-md transition-shadow dark:border-gray-800">
                                    <div className="p-5 border-b dark:border-gray-800">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
                                                {project.type.replace('-', ' ')}
                                            </span>
                                            <div className="flex space-x-1">
                                                <button onClick={() => handleRename(project.id, project.topic)} className="p-1 text-gray-400 hover:text-blue-600 rounded">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(project.id)} className="p-1 text-gray-400 hover:text-red-600 rounded">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <h4 className="font-bold text-lg dark:text-white truncate" title={project.topic}>{project.topic || 'Untitled'}</h4>
                                        <p className="text-sm text-gray-500 mt-1 truncate">{project.keyword ? `Keyword: ${project.keyword}` : 'No keyword'}</p>
                                        <p className="text-xs text-gray-400 mt-2">
                                            Updated: {new Date(project.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-800/50 p-3 flex justify-between">
                                        <Button variant="ghost" size="sm" className="text-blue-600" onClick={() => {
                                            navigator.clipboard.writeText(JSON.stringify(project.result, null, 2));
                                            alert('Copied to clipboard as JSON!');
                                        }}>
                                            <Copy className="w-4 h-4 mr-2" /> Copy Data
                                        </Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDuplicate(project)}>
                                            Duplicate
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
