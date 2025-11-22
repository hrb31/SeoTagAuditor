# SEO Meta Tag Analyzer - Design Guidelines

## Design Approach

**System-Based Approach**: Drawing from Linear's clean data presentation, Vercel's developer-focused UI, and Material Design's structured layouts. This tool prioritizes clarity, scanability, and professional polish for technical users (developers, marketers, SEO specialists).

## Typography System

**Font Stack**: 
- Primary: Inter (via Google Fonts CDN)
- Monospace: 'Fidelity Mono' for meta tag values and code snippets

**Hierarchy**:
- Page Title: text-3xl font-semibold
- Section Headers: text-xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base
- Meta Labels: text-sm font-medium uppercase tracking-wide
- Meta Values: text-sm font-mono
- Validation Messages: text-sm

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 3, 4, 6, 8, 12, and 16 consistently throughout.
- Component padding: p-6
- Section spacing: space-y-8
- Card gaps: gap-4
- Grid gaps: gap-6

**Container Strategy**:
- Main container: max-w-7xl mx-auto px-4 lg:px-8
- Content sections: max-w-6xl
- Preview cards: max-w-2xl for optimal readability

## Core Layout Structure

**Hero/Input Section** (h-auto, py-12):
- Centered layout with max-w-3xl
- Large input field with icon prefix (search/globe icon from Heroicons)
- Primary CTA button positioned inline with input
- Subtle background pattern or gradient for visual interest
- No hero image needed - focus on the tool interface

**Results Dashboard** (Multi-column grid):
- Two-column layout on desktop (lg:grid-cols-2)
- Left column: Meta tag panels and validation results
- Right column: Preview cards (Google, Facebook, Twitter, LinkedIn)
- Single column on mobile with previews stacked below meta tags

## Component Library

### Input Section
- Large search-style input (h-14) with rounded-xl corners
- Left-aligned globe/link icon (Heroicons)
- Inline analyze button with loading spinner state
- Error state styling for invalid URLs
- Recent searches dropdown (optional quick access)

### Meta Tag Display Cards
- White background cards with subtle border and shadow
- Organized by category: Basic SEO, Open Graph, Twitter Cards, Technical
- Each tag displayed as key-value pair with copy-to-clipboard functionality
- Color-coded status indicators: green (optimal), yellow (warning), red (missing/error)
- Expandable sections for tag groups with collapse/expand icons

### Validation Panel
- Checklist-style layout with status icons (checkmark, warning triangle, X)
- Grouped by severity: Critical Issues, Warnings, Suggestions
- Each item shows: issue description, current value (if exists), recommended value
- Actionable "Learn More" links to SEO best practices

### Preview Cards
**Google Search Preview**:
- Authentic Google SERP styling with blue title link
- Green URL breadcrumb
- Description snippet with character count indicator
- Desktop and mobile toggle view

**Social Media Previews** (Facebook, Twitter, LinkedIn):
- Card-style layouts matching each platform's native appearance
- Image preview area (16:9 for OG, 2:1 for Twitter)
- Title, description, and domain display
- Platform-specific styling cues (Facebook corners, Twitter borders)
- Fallback states for missing images

### Status Badges
- Pill-shaped badges with icons
- Success: checkmark icon, subtle green background
- Warning: alert icon, amber background
- Error: X icon, red background
- Info: info icon, blue background

## Navigation & Header

**Top Navigation Bar** (h-16):
- Logo/brand on left (text-based or simple icon)
- Centered page title "SEO Meta Tag Analyzer"
- Secondary actions on right: History, Settings icons
- Sticky positioning for persistent access

## Data Display Patterns

**Tag Table Format**:
- Alternating row backgrounds for scanability
- Fixed-width label column (w-48)
- Flexible value column with text wrapping
- Action icons (copy, edit) on hover

**Score Indicator**:
- Circular progress indicator showing overall SEO score (0-100)
- Positioned prominently in validation panel header
- Color gradient based on score (red → yellow → green)

## Interaction States

**Loading States**:
- Skeleton screens for preview cards
- Pulsing animation on meta tag placeholders
- Progress indicator in input field during fetch

**Empty States**:
- Centered illustration with prompt text
- "Enter a URL to analyze SEO meta tags" message
- Example URLs as clickable suggestions

**Error States**:
- Inline error messages below input
- Failed preview cards show "Unable to generate preview" with retry option
- Network error banner at top of results

## Responsive Behavior

**Desktop (lg:)**: Two-column layout, side-by-side previews
**Tablet (md:)**: Two-column with adjusted spacing
**Mobile**: Single column, stacked layout with previews after meta tags

## Icons

Use **Heroicons** (outline style) via CDN:
- Search/Globe for input
- Check-circle, Exclamation-triangle, X-circle for validation
- Clipboard for copy actions
- External-link for "Learn More"
- Chevrons for expand/collapse

## Animations

**Minimal, purposeful animations only**:
- Smooth transitions on card expansion (duration-300)
- Fade-in for results panel (opacity transition)
- Copy-to-clipboard success feedback (brief scale animation)
- No scroll-triggered or decorative animations

## Accessibility

- All interactive elements have proper focus states with visible outlines
- ARIA labels for icon-only buttons
- Semantic HTML for validation status (role="alert" for errors)
- Keyboard navigation support for all interactive elements
- Sufficient contrast ratios for all text (WCAG AA minimum)

---

**Design Philosophy**: Clean, data-dense, scannable. Every element serves a functional purpose. The interface should feel professional and trustworthy - like a tool serious developers and marketers rely on daily.