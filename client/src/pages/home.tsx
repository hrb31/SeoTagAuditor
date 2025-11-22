import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search, Globe, CheckCircle2, AlertTriangle, XCircle, Info, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { SeoAnalysisResult, ValidationIssue } from "@shared/schema";

export default function Home() {
  const [url, setUrl] = useState("");
  const { toast } = useToast();

  const analyzeMutation = useMutation<SeoAnalysisResult, Error, { url: string }>({
    mutationFn: async (data) => {
      const res = await apiRequest("POST", "/api/analyze", data);
      return res.json();
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Unable to analyze the website. Please check the URL and try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a URL to analyze",
        variant: "destructive",
      });
      return;
    }
    
    let urlToAnalyze = url.trim();
    
    // Add https:// if no protocol is specified
    if (!urlToAnalyze.startsWith('http://') && !urlToAnalyze.startsWith('https://')) {
      urlToAnalyze = 'https://' + urlToAnalyze;
    }
    
    try {
      new URL(urlToAnalyze);
      analyzeMutation.mutate({ url: urlToAnalyze });
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., example.com or https://example.com)",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Copied to clipboard",
    });
  };

  const getTagStatus = (issues: ValidationIssue[], relatedTitles: string[], content?: string): 'success' | 'warning' | 'error' | 'info' => {
    const relatedIssue = issues.find(issue => 
      relatedTitles.some(title => issue.title.includes(title))
    );
    
    if (relatedIssue) {
      if (relatedIssue.severity === 'critical') return 'error';
      if (relatedIssue.severity === 'warning') return 'warning';
      return 'info';
    }
    
    // If content is "Not set" or "Missing", show info status
    if (content && (content === 'Not set' || content === 'Missing')) return 'info';
    
    return 'success';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Search className="w-4 sm:w-5 h-4 sm:h-5 text-primary shrink-0" />
            <h1 className="text-base sm:text-lg font-semibold truncate">SEO Meta Tag Analyzer</h1>
          </div>
        </div>
      </header>

      {/* Hero/Input Section */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2 sm:mb-3">Analyze Your Website's SEO</h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Check meta tags, preview search results, and get optimization recommendations
            </p>
          </div>

          <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-12 h-14 text-base rounded-xl"
                data-testid="input-url"
              />
            </div>
            <Button 
              type="submit" 
              size="lg" 
              className="h-14 px-6 sm:px-8 rounded-xl shrink-0"
              disabled={analyzeMutation.isPending}
              data-testid="button-analyze"
            >
              {analyzeMutation.isPending ? "Analyzing..." : "Analyze"}
            </Button>
          </form>

          {/* Example URLs */}
          {!analyzeMutation.data && !analyzeMutation.isPending && (
            <div className="mt-6 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground mb-3">Try an example:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {["https://github.com", "https://vercel.com", "https://stripe.com"].map((exampleUrl) => (
                  <Button
                    key={exampleUrl}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUrl(exampleUrl);
                      analyzeMutation.mutate({ url: exampleUrl });
                    }}
                    data-testid={`button-example-${exampleUrl}`}
                  >
                    {exampleUrl.replace("https://", "")}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Section */}
      {(analyzeMutation.isPending || analyzeMutation.data) && (
        <section className="px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
          <div className="max-w-7xl mx-auto">
            {analyzeMutation.isPending && <AnalysisLoadingState />}

            {analyzeMutation.data && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Left Column: Meta Tags & Validation */}
                <div className="space-y-6">
                  {/* SEO Score */}
                  <ScoreCard score={analyzeMutation.data.seoScore} />

                  {/* Basic Meta Tags */}
                  <MetaTagsCard
                    title="Basic SEO Tags"
                    tags={[
                      { 
                        name: "Title", 
                        content: analyzeMutation.data.title || "Missing", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Missing Title', 'Title Too Short', 'Title Too Long'], analyzeMutation.data.title || "Missing") 
                      },
                      { 
                        name: "Description", 
                        content: analyzeMutation.data.description || "Missing", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Missing Meta Description', 'Description Too Short', 'Description Too Long'], analyzeMutation.data.description || "Missing") 
                      },
                      { 
                        name: "Canonical", 
                        content: analyzeMutation.data.canonical || "Not set", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Missing Canonical URL'], analyzeMutation.data.canonical || "Not set") 
                      },
                      { 
                        name: "Robots", 
                        content: analyzeMutation.data.robots || "Not set", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Page is Blocked', 'Links are Not Followed'], analyzeMutation.data.robots || "Not set") 
                      },
                      { 
                        name: "Viewport", 
                        content: analyzeMutation.data.viewport || "Not set", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Missing Viewport', 'Viewport Not Optimized'], analyzeMutation.data.viewport || "Not set") 
                      },
                      { 
                        name: "Charset", 
                        content: analyzeMutation.data.charset || "Not set", 
                        status: getTagStatus(analyzeMutation.data.validationIssues, ['Missing Charset'], analyzeMutation.data.charset || "Not set") 
                      },
                    ]}
                    onCopy={copyToClipboard}
                  />

                  {/* Open Graph Tags */}
                  {analyzeMutation.data.openGraphTags.length > 0 && (
                    <MetaTagsCard
                      title="Open Graph Tags"
                      tags={analyzeMutation.data.openGraphTags.map(tag => ({
                        name: tag.property,
                        content: tag.content,
                        status: 'success' as const,
                      }))}
                      onCopy={copyToClipboard}
                    />
                  )}

                  {/* Twitter Card Tags */}
                  {analyzeMutation.data.twitterCardTags.length > 0 && (
                    <MetaTagsCard
                      title="Twitter Card Tags"
                      tags={analyzeMutation.data.twitterCardTags.map(tag => ({
                        name: tag.name,
                        content: tag.content,
                        status: 'success' as const,
                      }))}
                      onCopy={copyToClipboard}
                    />
                  )}

                  {/* Validation Issues */}
                  <ValidationCard issues={analyzeMutation.data.validationIssues} />
                </div>

                {/* Right Column: Previews */}
                <div className="space-y-6">
                  {/* Google Search Preview */}
                  <GooglePreview
                    url={analyzeMutation.data.url}
                    title={analyzeMutation.data.title || "Untitled Page"}
                    description={analyzeMutation.data.description || "No description available"}
                  />

                  {/* Facebook Preview */}
                  <FacebookPreview
                    title={analyzeMutation.data.ogTitle || analyzeMutation.data.title || "Untitled"}
                    description={analyzeMutation.data.ogDescription || analyzeMutation.data.description || ""}
                    image={analyzeMutation.data.ogImage}
                    url={analyzeMutation.data.url}
                  />

                  {/* Twitter Preview */}
                  <TwitterPreview
                    title={analyzeMutation.data.twitterTitle || analyzeMutation.data.ogTitle || analyzeMutation.data.title || "Untitled"}
                    description={analyzeMutation.data.twitterDescription || analyzeMutation.data.ogDescription || analyzeMutation.data.description || ""}
                    image={analyzeMutation.data.twitterImage || analyzeMutation.data.ogImage}
                    url={analyzeMutation.data.url}
                  />

                  {/* LinkedIn Preview */}
                  <LinkedInPreview
                    title={analyzeMutation.data.ogTitle || analyzeMutation.data.title || "Untitled"}
                    description={analyzeMutation.data.ogDescription || analyzeMutation.data.description || ""}
                    image={analyzeMutation.data.ogImage}
                    url={analyzeMutation.data.url}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

// SEO Score Card Component
function ScoreCard({ score }: { score: number }) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Needs Improvement";
    return "Poor";
  };

  return (
    <Card data-testid="card-seo-score">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 space-y-0 pb-2">
        <div className="min-w-0">
          <CardTitle>SEO Score</CardTitle>
          <CardDescription>Overall optimization rating</CardDescription>
        </div>
        <div className="text-right">
          <div className={`text-3xl sm:text-4xl font-bold ${getScoreColor(score)}`} data-testid="text-score">
            {score}
          </div>
          <div className="text-xs sm:text-sm text-muted-foreground">{getScoreLabel(score)}</div>
        </div>
      </CardHeader>
    </Card>
  );
}

// Meta Tags Card Component
function MetaTagsCard({ 
  title, 
  tags, 
  onCopy 
}: { 
  title: string; 
  tags: Array<{ name: string; content: string; status: 'success' | 'warning' | 'error' | 'info' }>;
  onCopy: (text: string) => void;
}) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <Card data-testid={`card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4 sm:px-6">
        {tags.map((tag, index) => (
          <div key={index} className="space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                {getStatusIcon(tag.status)}
                <span className="text-xs sm:text-sm font-medium uppercase tracking-wide text-muted-foreground">
                  {tag.name}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => onCopy(tag.content)}
                data-testid={`button-copy-${tag.name.toLowerCase()}`}
              >
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
            <p className="text-xs sm:text-sm font-mono pl-6 break-words overflow-hidden" data-testid={`text-${tag.name.toLowerCase()}-value`}>
              {tag.content}
            </p>
            {index < tags.length - 1 && <Separator className="mt-3" />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Validation Card Component
function ValidationCard({ issues }: { issues: Array<any> }) {
  const criticalIssues = issues.filter(i => i.severity === 'critical');
  const warnings = issues.filter(i => i.severity === 'warning');
  const suggestions = issues.filter(i => i.severity === 'suggestion');

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="destructive" className="gap-1"><XCircle className="w-3 h-3" />Critical</Badge>;
      case 'warning':
        return <Badge className="gap-1 bg-yellow-100 text-yellow-900 border-yellow-200"><AlertTriangle className="w-3 h-3" />Warning</Badge>;
      default:
        return <Badge variant="secondary" className="gap-1"><Info className="w-3 h-3" />Suggestion</Badge>;
    }
  };

  if (issues.length === 0) {
    return (
      <Card data-testid="card-validation">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            All Checks Passed
          </CardTitle>
          <CardDescription>Your SEO implementation looks great!</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card data-testid="card-validation">
      <CardHeader>
        <CardTitle className="text-lg">SEO Recommendations</CardTitle>
        <CardDescription>
          {criticalIssues.length} critical · {warnings.length} warnings · {suggestions.length} suggestions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-4 sm:px-6">
        {issues.map((issue, index) => (
          <div key={index} className="space-y-2" data-testid={`issue-${index}`}>
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="pt-0.5 shrink-0">{getSeverityBadge(issue.severity)}</div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-medium break-words">{issue.title}</h4>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">{issue.description}</p>
                {issue.currentValue && (
                  <p className="text-xs font-mono text-muted-foreground mt-2 break-all">
                    Current: {issue.currentValue}
                  </p>
                )}
                {issue.recommendedValue && (
                  <p className="text-xs font-mono text-green-700 dark:text-green-400 mt-1 break-all">
                    Recommended: {issue.recommendedValue}
                  </p>
                )}
              </div>
            </div>
            {index < issues.length - 1 && <Separator />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Google Search Preview Component
function GooglePreview({ url, title, description }: { url: string; title: string; description: string }) {
  const displayUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const truncatedDescription = description.length > 160 ? description.slice(0, 157) + '...' : description;

  return (
    <Card data-testid="card-google-preview">
      <CardHeader>
        <CardTitle className="text-lg">Google Search Preview</CardTitle>
        <CardDescription>How your page appears in search results</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className="p-3 sm:p-4 bg-muted rounded-md space-y-1">
          <div className="text-xs text-green-700 dark:text-green-500 flex items-center gap-1 break-all">
            <Globe className="w-3 h-3 shrink-0" />
            {displayUrl}
          </div>
          <h3 className="text-lg sm:text-xl text-blue-700 dark:text-blue-400 hover:underline cursor-pointer font-sans break-words" data-testid="text-google-title">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-foreground/80" data-testid="text-google-description">
            {truncatedDescription}
          </p>
          <div className="text-xs text-muted-foreground pt-2">
            {description.length} / 160 characters
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Facebook Preview Component
function FacebookPreview({ title, description, image, url }: { title: string; description: string; image?: string; url: string }) {
  const displayUrl = url.replace(/^https?:\/\//, '').split('/')[0].toUpperCase();
  const truncatedDescription = description.length > 200 ? description.slice(0, 197) + '...' : description;

  return (
    <Card data-testid="card-facebook-preview">
      <CardHeader>
        <CardTitle className="text-lg">Facebook Preview</CardTitle>
        <CardDescription>How your page appears when shared on Facebook</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className="border rounded-md overflow-hidden bg-card">
          {image ? (
            <div className="aspect-[1.91/1] bg-muted flex items-center justify-center">
              <img src={image} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="aspect-[1.91/1] bg-muted flex items-center justify-center">
              <Globe className="w-12 sm:w-16 h-12 sm:h-16 text-muted-foreground/30" />
            </div>
          )}
          <div className="p-2 sm:p-3 bg-muted/30 space-y-1">
            <div className="text-xs text-muted-foreground uppercase break-all">{displayUrl}</div>
            <h4 className="font-semibold text-xs sm:text-sm line-clamp-2 break-words" data-testid="text-facebook-title">{title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2" data-testid="text-facebook-description">
              {truncatedDescription}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Twitter Preview Component
function TwitterPreview({ title, description, image, url }: { title: string; description: string; image?: string; url: string }) {
  const displayUrl = url.replace(/^https?:\/\//, '').split('/')[0];
  const truncatedDescription = description.length > 200 ? description.slice(0, 197) + '...' : description;

  return (
    <Card data-testid="card-twitter-preview">
      <CardHeader>
        <CardTitle className="text-lg">Twitter Preview</CardTitle>
        <CardDescription>How your page appears when shared on Twitter/X</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className="border rounded-xl overflow-hidden bg-card">
          {image ? (
            <div className="aspect-[2/1] bg-muted flex items-center justify-center">
              <img src={image} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="aspect-[2/1] bg-muted flex items-center justify-center">
              <Globe className="w-12 sm:w-16 h-12 sm:h-16 text-muted-foreground/30" />
            </div>
          )}
          <div className="p-2 sm:p-3 space-y-1 border-t">
            <div className="text-xs text-muted-foreground break-all">{displayUrl}</div>
            <h4 className="font-semibold text-xs sm:text-sm line-clamp-1 break-words" data-testid="text-twitter-title">{title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2" data-testid="text-twitter-description">
              {truncatedDescription}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// LinkedIn Preview Component
function LinkedInPreview({ title, description, image, url }: { title: string; description: string; image?: string; url: string }) {
  const displayUrl = url.replace(/^https?:\/\//, '').split('/')[0];
  const truncatedDescription = description.length > 150 ? description.slice(0, 147) + '...' : description;

  return (
    <Card data-testid="card-linkedin-preview">
      <CardHeader>
        <CardTitle className="text-lg">LinkedIn Preview</CardTitle>
        <CardDescription>How your page appears when shared on LinkedIn</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className="border rounded-sm overflow-hidden bg-card">
          {image ? (
            <div className="aspect-[1.91/1] bg-muted flex items-center justify-center">
              <img src={image} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="aspect-[1.91/1] bg-muted flex items-center justify-center">
              <Globe className="w-12 sm:w-16 h-12 sm:h-16 text-muted-foreground/30" />
            </div>
          )}
          <div className="p-2 sm:p-3 bg-muted/20 space-y-1 border-t">
            <h4 className="font-semibold text-xs sm:text-sm line-clamp-2 break-words" data-testid="text-linkedin-title">{title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2" data-testid="text-linkedin-description">
              {truncatedDescription}
            </p>
            <div className="text-xs text-muted-foreground pt-1 break-all">{displayUrl}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Loading State Component
function AnalysisLoadingState() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
        </Card>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2, 3].map((j) => (
                <div key={j} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent>
              <Skeleton className="aspect-[2/1] w-full rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
