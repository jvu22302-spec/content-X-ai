export interface SEOResult {
    seoTitle: string[];
    metaDescription: string;
    slug: string;
    primaryKeyword: string;
    secondaryKeywords: string[];
    longTailKeywords: string[];
    relatedKeywords: string[];
    searchIntent: string;
    h1: string;
    h2Suggestions: string[];
    h3Suggestions: string[];
    faq: { question: string; answer: string; }[];
    contentOutline: string[];
    featuredSnippetOpportunities: string[];
    semanticTopics: string[];
    imageAltText: string[];
    internalLinkIdeas: string[];
    externalReferenceIdeas: string[];
    contentAngles: string[];
    ctaSuggestions: string[];
    seoScore: number;
}

export interface ContentSection {
    heading: string;
    content: string;
}

export interface ContentResult {
    title: string;
    intro: string;
    sections: ContentSection[];
    conclusion: string;
    cta: string;
    fullContent: string;
    wordCount: number;
    analysis: {
        readability: string;
        targetAudienceMatch: string;
        keywordUsage: string;
        toneMatch: string;
        structureQuality: string;
        ctaQuality: string;
    };
}

export interface ScriptScene {
    sceneNumber: number;
    visual: string;
    cameraDirection?: string;
    bRoll?: string;
    onScreenText?: string;
    voiceOver: string;
    transition?: string;
}

export interface ScriptResult {
    title: string;
    hookOptions: string[];
    selectedHook: string;
    opening: string;
    scenes: ScriptScene[];
    ctaOptions: string[];
    selectedCTA: string;
    closing: string;
    fullScript: string;
    productionNotes: string;
    estimatedDuration: string;
}

export interface YouTubeSEOResult {
    primaryTitle: string;
    additionalTitles: string[];
    primaryKeyword: string;
    secondaryKeywords: string[];
    searchPhrases: string[];
    videoDescription: string;
    shortDescription: string;
    tags: string[];
    hashtags: string[];
    hook: string;
    thumbnailText: string[];
    thumbnailConcepts: string[];
    chapters: { timestamp: string; label: string; }[];
    faq: { question: string; answer: string; }[];
    relatedTopics: string[];
    cta: string;
    pinnedComment: string;
    keywordPlacement: string[];
    contentAngle: string;
    score: number;
}

export interface InstagramSEOResult {
    caption: string;
    firstLineHook: string;
    keywords: string[];
    keywordPhrases: string[];
    hashtags: string[];
    cta: string;
    altText: string;
    reelTitle: string;
    onScreenText: string[];
    contentAngle: string;
    engagementQuestion: string;
    score: number;
}

export interface TikTokSEOResult {
    hook: string;
    caption: string;
    keywords: string[];
    keywordPhrases: string[];
    hashtags: string[];
    onScreenKeywords: string[];
    cta: string;
    videoTitleIdea: string;
    engagementPrompt: string;
    contentAngle: string;
    score: number;
}

export interface FacebookSEOResult {
    postTitle: string;
    postContent: string;
    keywords: string[];
    hashtags: string[];
    cta: string;
    engagementQuestion: string;
    imageVideoText: string;
    contentAngle: string;
    score: number;
}

export interface LinkedInSEOResult {
    openingHook: string;
    postContent: string;
    keywords: string[];
    hashtags: string[];
    cta: string;
    discussionQuestion: string;
    contentAngle: string;
    score: number;
}

export interface XSEOResult {
    post: string;
    alternativePost: string;
    keywords: string[];
    hashtags: string[];
    cta: string;
    engagementQuestion: string;
    threadHook?: string;
    threadTweets?: string[];
}

export interface PinterestSEOResult {
    pinTitle: string;
    pinDescription: string;
    primaryKeywords: string[];
    secondaryKeywords: string[];
    searchPhrases: string[];
    hashtags: string[];
    cta: string;
    boardSuggestion: string;
    imageText: string;
    score: number;
}

export interface SocialSEOResult {
    youtube?: YouTubeSEOResult;
    instagram?: InstagramSEOResult;
    tiktok?: TikTokSEOResult;
    facebook?: FacebookSEOResult;
    linkedin?: LinkedInSEOResult;
    x?: XSEOResult;
    pinterest?: PinterestSEOResult;
}

export interface KeywordCategory {
    category: string;
    keywords: {
        term: string;
        relevance: 'High' | 'Medium' | 'Low';
        intent: 'Informational' | 'Commercial' | 'Transactional' | 'Navigational';
    }[];
}

export interface KeywordsResult {
    primaryKeywords: string[];
    secondaryKeywords: string[];
    longTailKeywords: string[];
    relatedPhrases: string[];
    semanticKeywords: string[];
    questionKeywords: string[];
    platformSpecificPhrases: string[];
    categorizedKeywords: KeywordCategory[];
}

export interface HashtagGroup {
    groupName: string;
    hashtags: string[];
}

export interface HashtagsResult {
    recommendedSet: string[];
    groups: HashtagGroup[];
}

export interface RepurposeResult {
    youtube?: string;
    instagram?: string;
    tiktok?: string;
    facebook?: string;
    linkedin?: string;
    x?: string;
    pinterest?: string;
}

export interface ContentPackResult {
    seo?: SEOResult;
    content?: ContentResult;
    script?: ScriptResult;
    social?: SocialSEOResult;
    keywords?: KeywordsResult;
    hashtags?: HashtagsResult;
}

export type ResultType = 'seo' | 'content' | 'script' | 'social' | 'keywords' | 'hashtags' | 'repurpose' | 'content-pack';

export interface Project {
    id: string;
    type: ResultType;
    topic: string;
    keyword?: string;
    createdAt: string;
    result: any;
}

export interface HistoryItem {
    id: string;
    type: ResultType;
    date: string;
    topic: string;
    keyword?: string;
    preview?: string;
    result: any;
}

export interface Settings {
    theme: 'light' | 'dark' | 'system';
    defaultLanguage: string;
    defaultTone: string;
    defaultContentType: string;
}

export interface StorageData<T> {
    version: number;
    updatedAt: string;
    data: T;
}
