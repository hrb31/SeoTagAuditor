import type { Express } from "express";
import { createServer, type Server } from "http";
import axios from "axios";
import * as cheerio from "cheerio";
import { analyzeUrlSchema, type SeoAnalysisResult, type MetaTag, type OpenGraphTag, type TwitterCardTag, type ValidationIssue } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze", async (req, res) => {
    try {
      // Validate input
      const result = analyzeUrlSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid URL",
          message: result.error.errors[0].message 
        });
      }

      const { url } = result.data;

      // Fetch HTML content
      let html: string;
      try {
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SEO-Analyzer/1.0)',
          },
          timeout: 10000,
          maxRedirects: 5,
        });
        html = response.data;
      } catch (error) {
        return res.status(400).json({
          error: "Failed to fetch URL",
          message: "Unable to retrieve the website. Please check the URL and try again.",
        });
      }

      // Parse HTML
      const $ = cheerio.load(html);

      // Extract basic meta tags
      const title = $('title').first().text() || $('meta[property="og:title"]').attr('content') || '';
      const description = $('meta[name="description"]').attr('content') || '';
      const canonical = $('link[rel="canonical"]').attr('href') || '';
      const robots = $('meta[name="robots"]').attr('content') || '';
      const viewport = $('meta[name="viewport"]').attr('content') || '';
      const charset = $('meta[charset]').attr('charset') || '';

      // Extract Open Graph tags
      const openGraphTags: OpenGraphTag[] = [];
      $('meta[property^="og:"]').each((_, el) => {
        const property = $(el).attr('property');
        const content = $(el).attr('content');
        if (property && content) {
          openGraphTags.push({ property, content });
        }
      });

      const ogTitle = $('meta[property="og:title"]').attr('content') || '';
      const ogDescription = $('meta[property="og:description"]').attr('content') || '';
      const ogImage = $('meta[property="og:image"]').attr('content') || '';
      const ogUrl = $('meta[property="og:url"]').attr('content') || '';
      const ogType = $('meta[property="og:type"]').attr('content') || '';
      const ogSiteName = $('meta[property="og:site_name"]').attr('content') || '';

      // Extract Twitter Card tags
      const twitterCardTags: TwitterCardTag[] = [];
      $('meta[name^="twitter:"]').each((_, el) => {
        const name = $(el).attr('name');
        const content = $(el).attr('content');
        if (name && content) {
          twitterCardTags.push({ name, content });
        }
      });

      const twitterCard = $('meta[name="twitter:card"]').attr('content') || '';
      const twitterTitle = $('meta[name="twitter:title"]').attr('content') || '';
      const twitterDescription = $('meta[name="twitter:description"]').attr('content') || '';
      const twitterImage = $('meta[name="twitter:image"]').attr('content') || '';
      const twitterSite = $('meta[name="twitter:site"]').attr('content') || '';
      const twitterCreator = $('meta[name="twitter:creator"]').attr('content') || '';

      // Collect all meta tags for detailed view
      const allMetaTags: MetaTag[] = [
        { name: 'Title', content: title, status: title ? 'success' : 'error' },
        { name: 'Description', content: description, status: description ? 'success' : 'error' },
        { name: 'Canonical', content: canonical, status: canonical ? 'success' : 'warning' },
        { name: 'Robots', content: robots, status: robots ? 'info' : 'warning' },
        { name: 'Viewport', content: viewport, status: viewport ? 'success' : 'warning' },
        { name: 'Charset', content: charset, status: charset ? 'success' : 'warning' },
      ];

      // Validate and generate recommendations
      const validationIssues: ValidationIssue[] = [];
      
      // Calculate score based on weighted criteria (0-100 scale)
      let scorePoints = 0;
      let maxPoints = 0;

      // Title validation (20 points max)
      maxPoints += 20;
      if (!title) {
        validationIssues.push({
          severity: 'critical',
          title: 'Missing Title Tag',
          description: 'Every page must have a unique, descriptive title tag. This is crucial for SEO and appears in search results.',
          recommendedValue: 'Add a <title> tag with 50-60 characters describing your page',
        });
      } else if (title.length < 30 || title.length > 60) {
        const issue = title.length < 30 ? 'Title Too Short' : 'Title Too Long';
        validationIssues.push({
          severity: 'warning',
          title: issue,
          description: title.length < 30 
            ? 'Title should be 50-60 characters for optimal display in search results.'
            : 'Titles longer than 60 characters may be truncated in search results.',
          currentValue: `${title.length} characters`,
          recommendedValue: '50-60 characters',
        });
        scorePoints += 15; // Partial credit
      } else {
        scorePoints += 20; // Perfect title
      }

      // Description validation (20 points max)
      maxPoints += 20;
      if (!description) {
        validationIssues.push({
          severity: 'critical',
          title: 'Missing Meta Description',
          description: 'Meta description appears in search results and influences click-through rates.',
          recommendedValue: 'Add a meta description with 150-160 characters summarizing your page content',
        });
      } else if (description.length < 120 || description.length > 160) {
        const issue = description.length < 120 ? 'Description Too Short' : 'Description Too Long';
        validationIssues.push({
          severity: 'warning',
          title: issue,
          description: description.length < 120
            ? 'Meta description should be 150-160 characters to maximize space in search results.'
            : 'Descriptions longer than 160 characters may be truncated in search results.',
          currentValue: `${description.length} characters`,
          recommendedValue: '150-160 characters',
        });
        scorePoints += 15; // Partial credit
      } else {
        scorePoints += 20; // Perfect description
      }

      // Viewport validation (15 points max)
      maxPoints += 15;
      if (!viewport) {
        validationIssues.push({
          severity: 'critical',
          title: 'Missing Viewport Meta Tag',
          description: 'Viewport tag is essential for responsive design and mobile-friendliness.',
          recommendedValue: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
        });
      } else if (!viewport.includes('width=device-width')) {
        validationIssues.push({
          severity: 'warning',
          title: 'Viewport Not Optimized',
          description: 'Viewport should include width=device-width for proper mobile responsiveness.',
          currentValue: viewport,
          recommendedValue: 'width=device-width, initial-scale=1',
        });
        scorePoints += 10; // Partial credit
      } else {
        scorePoints += 15;
      }

      // Canonical URL (10 points max)
      maxPoints += 10;
      if (!canonical) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Canonical URL',
          description: 'Canonical tags help prevent duplicate content issues by specifying the preferred version of a page.',
          recommendedValue: 'Add a <link rel="canonical"> tag',
        });
      } else {
        scorePoints += 10;
      }

      // Charset (5 points max)
      maxPoints += 5;
      if (!charset) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Charset Declaration',
          description: 'Charset declaration ensures proper text encoding and prevents character display issues.',
          recommendedValue: 'Add <meta charset="utf-8"> in the <head> section',
        });
      } else {
        scorePoints += 5;
      }

      // Robots validation (penalty only if blocking)
      let robotsPenalty = 1.0; // Multiplier (1.0 = no penalty)
      if (robots) {
        const robotsLower = robots.toLowerCase();
        if (robotsLower.includes('noindex')) {
          validationIssues.push({
            severity: 'critical',
            title: 'Page is Blocked from Search Engines',
            description: 'The robots meta tag contains "noindex", preventing search engines from indexing this page.',
            currentValue: robots,
            recommendedValue: 'Remove "noindex" unless intentionally blocking the page from search results',
          });
          robotsPenalty = 0.7; // 30% penalty
        } else if (robotsLower.includes('nofollow')) {
          validationIssues.push({
            severity: 'warning',
            title: 'Links are Not Followed',
            description: 'The robots meta tag contains "nofollow", preventing search engines from following links on this page.',
            currentValue: robots,
          });
          robotsPenalty = 0.9; // 10% penalty
        }
      }

      // Open Graph tags (15 points max)
      maxPoints += 15;
      if (openGraphTags.length === 0) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Open Graph Tags',
          description: 'Open Graph tags control how your content appears when shared on Facebook, LinkedIn, and other platforms.',
          recommendedValue: 'Add og:title, og:description, og:image, and og:url tags',
        });
      } else {
        let ogPoints = 0;
        if (ogTitle) ogPoints += 4;
        else {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:title',
            description: 'Add an Open Graph title for better social media sharing.',
            recommendedValue: 'Add <meta property="og:title" content="Your Page Title">',
          });
        }
        if (ogDescription) ogPoints += 4;
        else {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:description',
            description: 'Add an Open Graph description for social media previews.',
            recommendedValue: 'Add <meta property="og:description" content="Your description">',
          });
        }
        if (ogImage) ogPoints += 7;
        else {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:image',
            description: 'An image makes your content more engaging when shared on social media.',
            recommendedValue: 'Add <meta property="og:image" content="https://example.com/image.jpg"> (min 1200x630px)',
          });
        }
        scorePoints += ogPoints;
      }

      // Twitter Card tags (15 points max)
      maxPoints += 15;
      if (twitterCardTags.length === 0) {
        validationIssues.push({
          severity: 'suggestion',
          title: 'Missing Twitter Card Tags',
          description: 'Twitter Card tags control how your content appears when shared on Twitter/X.',
          recommendedValue: 'Add twitter:card, twitter:title, twitter:description, and twitter:image tags',
        });
      } else {
        let twitterPoints = 0;
        if (twitterCard) twitterPoints += 15;
        else {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing twitter:card',
            description: 'Specify the type of Twitter Card to use.',
            recommendedValue: 'Add <meta name="twitter:card" content="summary_large_image">',
          });
        }
        scorePoints += twitterPoints;
      }

      // Calculate final score as percentage with robots penalty applied
      const baseScore = (scorePoints / maxPoints) * 100;
      const seoScore = Math.max(0, Math.min(100, Math.round(baseScore * robotsPenalty)));

      const analysis: SeoAnalysisResult = {
        url,
        title,
        description,
        canonical,
        robots,
        viewport,
        charset,
        ogTitle,
        ogDescription,
        ogImage,
        ogUrl,
        ogType,
        ogSiteName,
        twitterCard,
        twitterTitle,
        twitterDescription,
        twitterImage,
        twitterSite,
        twitterCreator,
        allMetaTags,
        openGraphTags,
        twitterCardTags,
        validationIssues,
        seoScore,
      };

      res.json(analysis);
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({
        error: "Analysis failed",
        message: "An unexpected error occurred while analyzing the website.",
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
