import { z } from "zod";

// URL validation schema
export const analyzeUrlSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
});

export type AnalyzeUrlInput = z.infer<typeof analyzeUrlSchema>;

// SEO Analysis Result Types
export interface MetaTag {
  name: string;
  content: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

export interface OpenGraphTag {
  property: string;
  content: string;
}

export interface TwitterCardTag {
  name: string;
  content: string;
}

export interface ValidationIssue {
  severity: 'critical' | 'warning' | 'suggestion';
  title: string;
  description: string;
  currentValue?: string;
  recommendedValue?: string;
}

export interface SeoAnalysisResult {
  url: string;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  viewport?: string;
  charset?: string;
  
  // Open Graph tags
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  ogSiteName?: string;
  
  // Twitter Card tags
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterSite?: string;
  twitterCreator?: string;
  
  // All meta tags for detailed view
  allMetaTags: MetaTag[];
  openGraphTags: OpenGraphTag[];
  twitterCardTags: TwitterCardTag[];
  
  // Validation results
  validationIssues: ValidationIssue[];
  seoScore: number; // 0-100
}

export interface AnalysisError {
  error: string;
  message: string;
}
