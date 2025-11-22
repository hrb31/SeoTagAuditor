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
      let seoScore = 100;

      // Validate title
      if (!title) {
        validationIssues.push({
          severity: 'critical',
          title: 'Missing Title Tag',
          description: 'Every page must have a unique, descriptive title tag. This is crucial for SEO and appears in search results.',
          recommendedValue: 'Add a <title> tag with 50-60 characters describing your page',
        });
        seoScore -= 20;
      } else if (title.length < 30) {
        validationIssues.push({
          severity: 'warning',
          title: 'Title Too Short',
          description: 'Title should be 50-60 characters for optimal display in search results.',
          currentValue: `${title.length} characters`,
          recommendedValue: '50-60 characters',
        });
        seoScore -= 5;
      } else if (title.length > 60) {
        validationIssues.push({
          severity: 'warning',
          title: 'Title Too Long',
          description: 'Titles longer than 60 characters may be truncated in search results.',
          currentValue: `${title.length} characters`,
          recommendedValue: '50-60 characters',
        });
        seoScore -= 5;
      }

      // Validate description
      if (!description) {
        validationIssues.push({
          severity: 'critical',
          title: 'Missing Meta Description',
          description: 'Meta description appears in search results and influences click-through rates.',
          recommendedValue: 'Add a meta description with 150-160 characters summarizing your page content',
        });
        seoScore -= 20;
      } else if (description.length < 120) {
        validationIssues.push({
          severity: 'warning',
          title: 'Description Too Short',
          description: 'Meta description should be 150-160 characters to maximize space in search results.',
          currentValue: `${description.length} characters`,
          recommendedValue: '150-160 characters',
        });
        seoScore -= 5;
      } else if (description.length > 160) {
        validationIssues.push({
          severity: 'warning',
          title: 'Description Too Long',
          description: 'Descriptions longer than 160 characters may be truncated in search results.',
          currentValue: `${description.length} characters`,
          recommendedValue: '150-160 characters',
        });
        seoScore -= 5;
      }

      // Validate canonical URL
      if (!canonical) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Canonical URL',
          description: 'Canonical tags help prevent duplicate content issues by specifying the preferred version of a page.',
          recommendedValue: 'Add a <link rel="canonical"> tag',
        });
        seoScore -= 5;
      }

      // Validate Open Graph tags
      if (openGraphTags.length === 0) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Open Graph Tags',
          description: 'Open Graph tags control how your content appears when shared on Facebook, LinkedIn, and other platforms.',
          recommendedValue: 'Add og:title, og:description, og:image, and og:url tags',
        });
        seoScore -= 10;
      } else {
        if (!ogTitle) {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:title',
            description: 'Add an Open Graph title for better social media sharing.',
            recommendedValue: 'Add <meta property="og:title" content="Your Page Title">',
          });
          seoScore -= 3;
        }
        if (!ogDescription) {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:description',
            description: 'Add an Open Graph description for social media previews.',
            recommendedValue: 'Add <meta property="og:description" content="Your description">',
          });
          seoScore -= 3;
        }
        if (!ogImage) {
          validationIssues.push({
            severity: 'suggestion',
            title: 'Missing og:image',
            description: 'An image makes your content more engaging when shared on social media.',
            recommendedValue: 'Add <meta property="og:image" content="https://example.com/image.jpg"> (min 1200x630px)',
          });
          seoScore -= 5;
        }
      }

      // Validate Twitter Card tags
      if (twitterCardTags.length === 0) {
        validationIssues.push({
          severity: 'suggestion',
          title: 'Missing Twitter Card Tags',
          description: 'Twitter Card tags control how your content appears when shared on Twitter/X.',
          recommendedValue: 'Add twitter:card, twitter:title, twitter:description, and twitter:image tags',
        });
        seoScore -= 5;
      } else if (!twitterCard) {
        validationIssues.push({
          severity: 'suggestion',
          title: 'Missing twitter:card',
          description: 'Specify the type of Twitter Card to use.',
          recommendedValue: 'Add <meta name="twitter:card" content="summary_large_image">',
        });
        seoScore -= 2;
      }

      // Validate viewport
      if (!viewport) {
        validationIssues.push({
          severity: 'warning',
          title: 'Missing Viewport Meta Tag',
          description: 'Viewport tag is essential for responsive design and mobile-friendliness.',
          recommendedValue: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
        });
        seoScore -= 10;
      }

      // Ensure score doesn't go below 0
      seoScore = Math.max(0, seoScore);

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
