
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Sun, Moon, Monitor, Trash2, Shield, Download, Upload, RefreshCw } from 'lucide-react';
import { loadFromLocalStorage, saveToLocalStorage, removeFromLocalStorage, clearLocalStorage } from '../storage/local';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

import { useTitle } from '../hooks/useTitle';
export function Settings() {
    useTitle('Content X AI | Settings');
    const [theme, setTheme] = useState(loadFromLocalStorage('contentxai_theme', 'system'));
    const [language, setLanguage] = useState(loadFromLocalStorage('contentxai_lang', 'English'));
    const [tone, setTone] = useState(loadFromLocalStorage('contentxai_tone', 'Professional'));
    const [stats, setStats] = useState({ projects: 0, history: 0, drafts: 0 });
    
    // Dialog states
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogConfig, setDialogConfig] = useState<any>({});
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const updateStats = () => {
        const history = loadFromLocalStorage<any[]>('contentxai_history', []);
        const projects = loadFromLocalStorage<any[]>('contentxai_projects', []);
        const drafts = loadFromLocalStorage<any[]>('contentxai_drafts', []);
        setStats({ projects: projects.length, history: history.length, drafts: drafts.length });
    };

    useEffect(() => {
        updateStats();
    }, []);

    const handleThemeChange = (newTheme: string) => {
        setTheme(newTheme);
        saveToLocalStorage('contentxai_theme', newTheme);
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        if (newTheme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
        } else {
            root.classList.add(newTheme);
        }
    };

    const confirmAction = (title: string, message: string, onConfirm: () => void, confirmText = 'Delete', destructive = true) => {
        setDialogConfig({ title, message, onConfirm, confirmText, destructive });
        setDialogOpen(true);
    };

    const handleClearData = (key: string, name: string) => {
        confirmAction(
            `Clear ${name}?`,
            `Are you sure you want to delete all ${name.toLowerCase()}? This action cannot be undone.`,
            () => {
                removeFromLocalStorage(key);
                updateStats();
                setDialogOpen(false);
            }
        );
    };

    const handleClearAll = () => {
        confirmAction(
            'Clear All Local Data?',
            'Are you absolutely sure you want to clear ALL local data? This includes settings, projects, history, and drafts. This cannot be undone.',
            () => {
                clearLocalStorage();
                updateStats();
                handleThemeChange('system');
                setLanguage('English');
                setTone('Professional');
                setDialogOpen(false);
            },
            'Clear Everything'
        );
    };

    const handleResetSettings = () => {
        confirmAction(
            'Reset Settings?',
            'Are you sure you want to reset your preferences to default? Your projects and history will not be affected.',
            () => {
                removeFromLocalStorage('contentxai_theme');
                removeFromLocalStorage('contentxai_lang');
                removeFromLocalStorage('contentxai_tone');
                handleThemeChange('system');
                setLanguage('English');
                setTone('Professional');
                setDialogOpen(false);
            },
            'Reset Settings',
            false
        );
    };

    const handleExportBackup = () => {
        const backup = {
            app: "Content X AI",
            version: 1,
            exportedAt: new Date().toISOString(),
            data: {
                contentxai_theme: loadFromLocalStorage('contentxai_theme', 'system'),
                contentxai_lang: loadFromLocalStorage('contentxai_lang', 'English'),
                contentxai_tone: loadFromLocalStorage('contentxai_tone', 'Professional'),
                contentxai_projects: loadFromLocalStorage('contentxai_projects', []),
                contentxai_history: loadFromLocalStorage('contentxai_history', []),
                contentxai_drafts: loadFromLocalStorage('contentxai_drafts', [])
            }
        };

        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const date = new Date().toISOString().split('T')[0];
        a.download = `ContentXAI_Backup_${date}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const backup = JSON.parse(text);
                
                if (backup.app !== "Content X AI" || !backup.data) {
                    throw new Error("Invalid backup file format");
                }

                confirmAction(
                    'Import Backup',
                    'How would you like to import this backup? Replacing will overwrite your current local data.',
                    () => {
                        Object.entries(backup.data).forEach(([key, value]) => {
                            if (typeof value !== 'undefined') {
                                saveToLocalStorage(key, value);
                            }
                        });
                        updateStats();
                        setTheme(backup.data.contentxai_theme || 'system');
                        setLanguage(backup.data.contentxai_lang || 'English');
                        setTone(backup.data.contentxai_tone || 'Professional');
                        setDialogOpen(false);
                        alert('Backup successfully imported and replaced local data.');
                    },
                    'Replace Local Data'
                );

            } catch (err: any) {
                alert(`Failed to import backup: ${err.message}`);
            }
        };
        reader.readAsText(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="max-w-4xl space-y-6">
            <ConfirmDialog 
                isOpen={dialogOpen}
                title={dialogConfig.title}
                message={dialogConfig.message}
                onConfirm={dialogConfig.onConfirm}
                onCancel={() => setDialogOpen(false)}
                confirmText={dialogConfig.confirmText}
                destructive={dialogConfig.destructive}
            />

            <div>
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your preferences and local data storage.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Theme</label>
                        <div className="flex gap-4">
                            <Button variant={theme === 'light' ? 'primary' : 'outline'} onClick={() => handleThemeChange('light')}>
                                <Sun className="w-4 h-4 mr-2" /> Light
                            </Button>
                            <Button variant={theme === 'dark' ? 'primary' : 'outline'} onClick={() => handleThemeChange('dark')}>
                                <Moon className="w-4 h-4 mr-2" /> Dark
                            </Button>
                            <Button variant={theme === 'system' ? 'primary' : 'outline'} onClick={() => handleThemeChange('system')}>
                                <Monitor className="w-4 h-4 mr-2" /> System
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle>Defaults</CardTitle>
                    <Button variant="outline" size="sm" onClick={handleResetSettings}>
                        <RefreshCw className="w-4 h-4 mr-2" /> Reset Settings
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4 max-w-md">
                    <Select 
                        label="Default Language" 
                        value={language}
                        onChange={(e) => {
                            setLanguage(e.target.value);
                            saveToLocalStorage('contentxai_lang', e.target.value);
                        }}
                        options={[
                            { value: 'English', label: 'English' },
                            { value: 'Urdu', label: 'Urdu' },
                            { value: 'Spanish', label: 'Spanish' },
                            { value: 'French', label: 'French' },
                        ]} 
                    />
                    <Select 
                        label="Default Tone" 
                        value={tone}
                        onChange={(e) => {
                            setTone(e.target.value);
                            saveToLocalStorage('contentxai_tone', e.target.value);
                        }}
                        options={[
                            { value: 'Professional', label: 'Professional' },
                            { value: 'Friendly', label: 'Friendly' },
                            { value: 'Casual', label: 'Casual' },
                        ]} 
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center text-red-600 dark:text-red-400">
                        <Shield className="w-5 h-5 mr-2" />
                        Privacy, Backup & Storage
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-800">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            <strong>Your saved Content X AI workspace is stored locally in this browser.</strong><br/>
                            When you use AI generation, the information necessary for that request is sent to the AI service through our secure server-side API function. Content X AI does not persist your saved workspace or history on its server.
                        </p>
                    </div>

                    <div className="flex space-x-4 pt-2 pb-4">
                        <Button variant="outline" onClick={handleExportBackup}>
                            <Download className="w-4 h-4 mr-2" /> Export Backup
                        </Button>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleImportBackup} />
                        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="w-4 h-4 mr-2" /> Import Backup
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.projects}</div>
                            <div className="text-sm text-gray-500">Saved Projects</div>
                            <Button variant="ghost" size="sm" className="mt-2 w-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleClearData('contentxai_projects', 'Projects')}>
                                <Trash2 className="w-4 h-4 mr-2" /> Clear
                            </Button>
                        </div>
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.history}</div>
                            <div className="text-sm text-gray-500">History Items</div>
                            <Button variant="ghost" size="sm" className="mt-2 w-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleClearData('contentxai_history', 'History')}>
                                <Trash2 className="w-4 h-4 mr-2" /> Clear
                            </Button>
                        </div>
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.drafts}</div>
                            <div className="text-sm text-gray-500">Drafts</div>
                            <Button variant="ghost" size="sm" className="mt-2 w-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleClearData('contentxai_drafts', 'Drafts')}>
                                <Trash2 className="w-4 h-4 mr-2" /> Clear
                            </Button>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                        <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20" onClick={handleClearAll}>
                            Clear All Local Data
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
