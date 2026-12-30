import { Handler } from '@netlify/functions';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        headers: {
            'User-Agent': 'aistudio-build',
        }
    }
});

export const handler: Handler = async (event, context) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    let payload;
    try {
        payload = JSON.parse(event.body || '{}');
    } catch (e) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Malformed JSON' }) };
    }

    const { operation, input } = payload;
    
    // For backwards compatibility with Phase 1, if no operation is provided, assume it's the SEO operation and payload is the input
    const op = operation || 'seo';
    const data = operation ? input : payload;

    try {
        let prompt = '';
        let schema: any = {};

        if (op === 'seo') {
            const { topic, primaryKeyword, secondaryKeywords, targetAudience, searchIntent, country, language, contentType, tone } = data;
            if (!topic || !primaryKeyword) {
                return { statusCode: 400, body: JSON.stringify({ error: 'Topic and Primary Keyword are required.' }) };
            }
            prompt = `You are a world-class SEO expert and Content Strategist.
Generate a comprehensive, structured SEO package based on the following parameters:
- Topic: ${topic}
- Primary Keyword: ${primaryKeyword}
- Secondary Keywords: ${secondaryKeywords || 'None provided'}
- Target Audience: ${targetAudience || 'General Audience'}
- Search Intent: ${searchIntent || 'Auto Detect'}
- Country/Market: ${country || 'Global'}
- Language: ${language || 'English'}
- Content Type: ${contentType || 'Blog Post'}
- Tone: ${tone || 'Professional'}
Ensure all suggestions are highly optimized for search engines, relevant to the audience, and logically structured.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    seoTitle: { type: Type.ARRAY, items: { type: Type.STRING } },
                    metaDescription: { type: Type.STRING },
                    slug: { type: Type.STRING },
                    primaryKeyword: { type: Type.STRING },
                    secondaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    longTailKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    relatedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    searchIntent: { type: Type.STRING },
                    h1: { type: Type.STRING },
                    h2Suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    h3Suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    faq: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING }, answer: { type: Type.STRING } } } },
                    contentOutline: { type: Type.ARRAY, items: { type: Type.STRING } },
                    featuredSnippetOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                    semanticTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    imageAltText: { type: Type.ARRAY, items: { type: Type.STRING } },
                    internalLinkIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    externalReferenceIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    contentAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ctaSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    seoScore: { type: Type.NUMBER },
                }
            };
        } else if (op === 'content') {
            const { topic, primaryKeyword, secondaryKeywords, targetAudience, contentGoal, contentType, language, tone, contentLength, cta } = data;
            if (!topic) {
                return { statusCode: 400, body: JSON.stringify({ error: 'Topic is required.' }) };
            }
            prompt = `You are a world-class AI Content Creator.
Generate high-quality structured content tailored to the audience and goal.
- Topic: ${topic}
- Primary Keyword: ${primaryKeyword || 'None'}
- Secondary Keywords: ${secondaryKeywords || 'None'}
- Target Audience: ${targetAudience || 'General Audience'}
- Content Goal: ${contentGoal || 'Inform'}
- Content Type: ${contentType || 'Blog Post'}
- Language: ${language || 'English'}
- Tone: ${tone || 'Professional'}
- Content Length: ${contentLength || 'Medium'}
- Call To Action (CTA): ${cta || 'None'}

Adapt the structure to the Content Type (e.g., Blog Posts need titles and sections; Emails need subject lines and body; Landing Pages need value propositions and feature sections).`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    intro: { type: Type.STRING },
                    sections: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { heading: { type: Type.STRING }, content: { type: Type.STRING } } } },
                    conclusion: { type: Type.STRING },
                    cta: { type: Type.STRING },
                    fullContent: { type: Type.STRING },
                    wordCount: { type: Type.NUMBER },
                    analysis: {
                        type: Type.OBJECT,
                        properties: {
                            readability: { type: Type.STRING },
                            targetAudienceMatch: { type: Type.STRING },
                            keywordUsage: { type: Type.STRING },
                            toneMatch: { type: Type.STRING },
                            structureQuality: { type: Type.STRING },
                            ctaQuality: { type: Type.STRING },
                        }
                    }
                }
            };
        } else if (op === 'script') {
            const { topic, coreIdea, platform, videoType, videoDuration, targetAudience, language, tone, goal, cta } = data;
            if (!topic && !coreIdea) {
                return { statusCode: 400, body: JSON.stringify({ error: 'Topic or Core Idea is required.' }) };
            }
            prompt = `You are an expert Scriptwriter and Video Producer.
Generate a structured video script appropriate to the selected platform and duration.
- Topic/Core Idea: ${topic || coreIdea}
- Platform: ${platform || 'YouTube'}
- Video Type: ${videoType || 'Educational'}
- Duration: ${videoDuration || '60 seconds'}
- Target Audience: ${targetAudience || 'General Audience'}
- Language: ${language || 'English'}
- Tone: ${tone || 'Professional'}
- Goal: ${goal || 'Engage'}
- CTA Target: ${cta || 'None'}

Include scene directions (Visual, Camera direction, B-roll, On-screen text, Voice-over) only where they provide actual value.
Generate 5 hook options and select the best one. Generate 3 CTA options and select the best one.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    hookOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    selectedHook: { type: Type.STRING },
                    opening: { type: Type.STRING },
                    scenes: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                sceneNumber: { type: Type.NUMBER },
                                visual: { type: Type.STRING },
                                cameraDirection: { type: Type.STRING },
                                bRoll: { type: Type.STRING },
                                onScreenText: { type: Type.STRING },
                                voiceOver: { type: Type.STRING },
                                transition: { type: Type.STRING }
                            }
                        }
                    },
                    ctaOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    selectedCTA: { type: Type.STRING },
                    closing: { type: Type.STRING },
                    fullScript: { type: Type.STRING },
                    productionNotes: { type: Type.STRING },
                    estimatedDuration: { type: Type.STRING }
                }
            };
        } else if (op === 'regenerate-section') {
            const { topic, sectionName, currentText, context } = data;
            if (!sectionName || !currentText) {
                return { statusCode: 400, body: JSON.stringify({ error: 'Section name and current text are required.' }) };
            }
            prompt = `You are a world-class AI Content Creator.
Rewrite the following section of an article.
- Topic: ${topic}
- Section Name: ${sectionName}
- Current Text: ${currentText}
- Overall Context: ${context || 'None'}

Rewrite the section to make it better while keeping the same general intent and tone. Return the updated text perfectly formatted.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    rewrittenText: { type: Type.STRING }
                }
            };
        
        } else if (op === 'youtube-seo') {
            prompt = `Generate a complete YouTube SEO package. Topic: ${data.topic}, Keyword: ${data.primaryKeyword}. Tone: ${data.tone || 'Professional'}. Goal: ${data.contentGoal || 'Inform'}. Target Audience: ${data.targetAudience || 'General'}.
Do not claim guaranteed ranking.`;
            schema = {
                type: Type.OBJECT, properties: {
                    primaryTitle: { type: Type.STRING },
                    additionalTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
                    primaryKeyword: { type: Type.STRING },
                    secondaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    searchPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    videoDescription: { type: Type.STRING },
                    shortDescription: { type: Type.STRING },
                    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hook: { type: Type.STRING },
                    thumbnailText: { type: Type.ARRAY, items: { type: Type.STRING } },
                    thumbnailConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    chapters: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { timestamp: { type: Type.STRING }, label: { type: Type.STRING } } } },
                    faq: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING }, answer: { type: Type.STRING } } } },
                    relatedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    pinnedComment: { type: Type.STRING },
                    keywordPlacement: { type: Type.ARRAY, items: { type: Type.STRING } },
                    contentAngle: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'instagram-seo') {
            prompt = `Generate Instagram SEO content. Concise, visually oriented, engagement-focused. Topic: ${data.topic}. Keyword: ${data.primaryKeyword}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    caption: { type: Type.STRING },
                    firstLineHook: { type: Type.STRING },
                    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    keywordPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    altText: { type: Type.STRING },
                    reelTitle: { type: Type.STRING },
                    onScreenText: { type: Type.ARRAY, items: { type: Type.STRING } },
                    contentAngle: { type: Type.STRING },
                    engagementQuestion: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'tiktok-seo') {
            prompt = `Generate TikTok SEO content for short-form discovery and retention. Topic: ${data.topic}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    hook: { type: Type.STRING },
                    caption: { type: Type.STRING },
                    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    keywordPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    onScreenKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    videoTitleIdea: { type: Type.STRING },
                    engagementPrompt: { type: Type.STRING },
                    contentAngle: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'facebook-seo') {
            prompt = `Generate Facebook SEO content. Topic: ${data.topic}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    postTitle: { type: Type.STRING },
                    postContent: { type: Type.STRING },
                    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    engagementQuestion: { type: Type.STRING },
                    imageVideoText: { type: Type.STRING },
                    contentAngle: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'linkedin-seo') {
            prompt = `Generate LinkedIn SEO content. Professional, natural, avoid excessive hashtags. Topic: ${data.topic}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    openingHook: { type: Type.STRING },
                    postContent: { type: Type.STRING },
                    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    discussionQuestion: { type: Type.STRING },
                    contentAngle: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'x-seo') {
            prompt = `Generate X/Twitter SEO content. Thread Mode enabled. Respect practical character limits. Topic: ${data.topic}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    post: { type: Type.STRING },
                    alternativePost: { type: Type.STRING },
                    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    engagementQuestion: { type: Type.STRING },
                    threadHook: { type: Type.STRING },
                    threadTweets: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            };
        } else if (op === 'pinterest-seo') {
            prompt = `Generate Pinterest SEO content. Topic: ${data.topic}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    pinTitle: { type: Type.STRING },
                    pinDescription: { type: Type.STRING },
                    primaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    secondaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    searchPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    cta: { type: Type.STRING },
                    boardSuggestion: { type: Type.STRING },
                    imageText: { type: Type.STRING },
                    score: { type: Type.NUMBER }
                }
            };
        } else if (op === 'hashtags') {
            prompt = `Generate a Hashtag Set. Topic: ${data.topic}, Keyword: ${data.keyword}, Platform: ${data.platform}. Provide AI-generated hashtag suggestions without fabricating trending status. Requested Amount: ${data.amount || '10'}.`;
            schema = {
                type: Type.OBJECT, properties: {
                    recommendedSet: { type: Type.ARRAY, items: { type: Type.STRING } },
                    groups: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { groupName: { type: Type.STRING }, hashtags: { type: Type.ARRAY, items: { type: Type.STRING } } } } }
                }
            };
        } else if (op === 'keywords') {
            prompt = `Generate Keywords. Topic: ${data.topic}. Niche: ${data.niche}. Identify relevance and intent. Do not claim exact search volume.`;
            schema = {
                type: Type.OBJECT, properties: {
                    primaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    secondaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    longTailKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    relatedPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    semanticKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    questionKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    platformSpecificPhrases: { type: Type.ARRAY, items: { type: Type.STRING } },
                    categorizedKeywords: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { category: { type: Type.STRING }, keywords: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { term: { type: Type.STRING }, relevance: { type: Type.STRING }, intent: { type: Type.STRING } } } } } } }
                }
            };
        } else if (op === 'repurpose-platform') {
            prompt = `Repurpose content. Source: ${data.source}. Target Platform: ${data.platform}. Adapt to the platform appropriately, do not just truncate.`;
            schema = { type: Type.OBJECT, properties: { repurposedContent: { type: Type.STRING } } };
} else {
            return { statusCode: 400, body: JSON.stringify({ error: 'Unknown operation.' }) };
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.1-pro-preview",
            contents: prompt,
            config: {
                thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });

        const resultJson = response.text;
        
        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: resultJson
        };
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Something went wrong while generating content. Please try again.' })
        };
    }
};
