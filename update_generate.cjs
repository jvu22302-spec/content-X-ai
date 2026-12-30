const fs = require('fs');
const content = fs.readFileSync('netlify/functions/generate.ts', 'utf8');

// I will just add the else if blocks right before the `else { return { statusCode: 400 ... } }`
const insertionPoint = "} else {\n            return { statusCode: 400, body: JSON.stringify({ error: 'Unknown operation.' }) };\n        }";

const newBlocks = `
        } else if (op === 'youtube-seo') {
            prompt = \`Generate a complete YouTube SEO package. Topic: \${data.topic}, Keyword: \${data.primaryKeyword}. Tone: \${data.tone || 'Professional'}. Goal: \${data.contentGoal || 'Inform'}. Target Audience: \${data.targetAudience || 'General'}.\nDo not claim guaranteed ranking.\`;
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
            prompt = \`Generate Instagram SEO content. Concise, visually oriented, engagement-focused. Topic: \${data.topic}. Keyword: \${data.primaryKeyword}.\`;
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
            prompt = \`Generate TikTok SEO content for short-form discovery and retention. Topic: \${data.topic}.\`;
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
            prompt = \`Generate Facebook SEO content. Topic: \${data.topic}.\`;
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
            prompt = \`Generate LinkedIn SEO content. Professional, natural, avoid excessive hashtags. Topic: \${data.topic}.\`;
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
            prompt = \`Generate X/Twitter SEO content. Thread Mode enabled. Respect practical character limits. Topic: \${data.topic}.\`;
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
            prompt = \`Generate Pinterest SEO content. Topic: \${data.topic}.\`;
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
            prompt = \`Generate a Hashtag Set. Topic: \${data.topic}, Keyword: \${data.keyword}, Platform: \${data.platform}. Provide AI-generated hashtag suggestions without fabricating trending status. Requested Amount: \${data.amount || '10'}.\`;
            schema = {
                type: Type.OBJECT, properties: {
                    recommendedSet: { type: Type.ARRAY, items: { type: Type.STRING } },
                    groups: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { groupName: { type: Type.STRING }, hashtags: { type: Type.ARRAY, items: { type: Type.STRING } } } } }
                }
            };
        } else if (op === 'keywords') {
            prompt = \`Generate Keywords. Topic: \${data.topic}. Niche: \${data.niche}. Identify relevance and intent. Do not claim exact search volume.\`;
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
            prompt = \`Repurpose content. Source: \${data.source}. Target Platform: \${data.platform}. Adapt to the platform appropriately, do not just truncate.\`;
            schema = { type: Type.OBJECT, properties: { repurposedContent: { type: Type.STRING } } };
`;

const updated = content.replace(insertionPoint, newBlocks + insertionPoint);
fs.writeFileSync('netlify/functions/generate.ts', updated);
console.log('updated');
