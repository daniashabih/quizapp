/**
 * Schema.org JSON-LD Structured Data Builder, Validator, and DOM Manager for HangBug.
 *
 * Implements eligible, accurate, and non-duplicative Schema.org types:
 * 1. Organization Schema for HangBug.
 * 2. WebSite Schema for the official website (https://www.hangbug.com).
 * 3. WebPage Schema for important public and utility pages.
 * 4. BreadcrumbList Schema for navigation hierarchy.
 * 5. Article Schema strictly for genuine blog articles.
 * 6. SoftwareApplication Schema for the HangBug application and interactive games.
 * 7. ProfilePage (and EducationalOccupationalCredential / ItemList) only where appropriate.
 *
 * Strictly avoids fabricated ratings, reviews, prices, or awards.
 */

import { BRAND_KNOWLEDGE } from '../config/brandEntity.js';

export const SITE_URL = BRAND_KNOWLEDGE.origin;
export const SITE_HOME_URL = BRAND_KNOWLEDGE.websiteUrl;
export const SITE_NAME = BRAND_KNOWLEDGE.brandName;
export const SITE_ALTERNATE_NAME = BRAND_KNOWLEDGE.alternateNames;
export const BRAND_CATEGORY = BRAND_KNOWLEDGE.category;
export const OFFICIAL_TITLE = BRAND_KNOWLEDGE.officialTitle;
export const OFFICIAL_DESCRIPTION = BRAND_KNOWLEDGE.brandDescription;
export const OFFICIAL_META_DESCRIPTION = BRAND_KNOWLEDGE.metaDescription;
export const LOGO_URL = BRAND_KNOWLEDGE.officialLogo.full;
export const ICON_URL = BRAND_KNOWLEDGE.officialLogo.icon;
export const FAVICON_48_URL = 'https://www.hangbug.com/favicon-48x48.png';
export const SUPPORT_EMAIL = BRAND_KNOWLEDGE.contact.supportEmail;
export const EDITORIAL_GUIDELINES_URL = BRAND_KNOWLEDGE.contact.editorialGuidelinesUrl;
export const ANDROID_PACKAGE_NAME = 'com.hangbug.app';
export const APP_VERSION = '1.3.3';
export const JSONLD_SCRIPT_ID = 'hangbug-jsonld';
export const VERIFIED_SAME_AS_PROFILES = BRAND_KNOWLEDGE.officialSocialProfiles;
export const ORGANIZATION_KNOWS_ABOUT = BRAND_KNOWLEDGE.knowsAbout;

const FORBIDDEN_FABRICATED_KEYS = new Set([
    'aggregateRating',
    'review',
    'reviews',
    'ratingValue',
    'reviewCount',
    'bestRating',
    'worstRating',
    'award',
    'awards'
]);

const DEFAULT_BREADCRUMB_LABELS = {
    '/': 'Home',
    '/technologies': 'Technologies',
    '/games': 'Games',
    '/blog': 'Blog & Tutorials',
    '/questions': 'Programming Q&A',
    '/resources': 'Learning Resources',
    '/leaderboard': 'Leaderboard',
    '/leaderboard/full': 'Full Global Leaderboard',
    '/about': 'About Us',
    '/editorial-guidelines': 'Editorial Guidelines',
    '/contact': 'Contact Support',
    '/privacy-policy': 'Privacy Policy',
    '/terms': 'Terms of Service',
    '/delete-account': 'Delete Account',
    '/certificate/view': 'Verify Certificate',
    '/dashboard': 'Dashboard',
    '/dashboard/profile': 'Developer Profile'
};

/**
 * Normalizes a relative path or full URL to a canonical HangBug URL.
 * @param {string} pathOrUrl
 * @returns {string}
 */
export function normalizeCanonicalUrl(pathOrUrl = '/') {
    if (!pathOrUrl || typeof pathOrUrl !== 'string') {
        return SITE_HOME_URL;
    }
    const trimmed = pathOrUrl.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        if (trimmed === SITE_URL || trimmed === SITE_HOME_URL) {
            return SITE_HOME_URL;
        }
        return trimmed.replace(/\/+$/, '');
    }
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    if (cleanPath === '/') {
        return SITE_HOME_URL;
    }
    return `${SITE_URL}${cleanPath.replace(/\/+$/, '')}`;
}

/**
 * 1. Organization Schema for Hangbug
 */
export function buildOrganizationSchema(options = {}) {
    const sameAsList = Array.isArray(options.sameAs)
        ? options.sameAs.filter(u => typeof u === 'string' && u.startsWith('https://'))
        : VERIFIED_SAME_AS_PROFILES;

    const orgSchema = {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: SITE_HOME_URL,
        slogan: BRAND_CATEGORY,
        logo: {
            '@type': 'ImageObject',
            '@id': `${SITE_URL}/#logo`,
            url: LOGO_URL,
            contentUrl: LOGO_URL,
            width: 1024,
            height: 1024,
            caption: 'HANGBUG – Programming Education and Coding Practice Platform'
        },
        image: LOGO_URL,
        description: OFFICIAL_DESCRIPTION,
        email: SUPPORT_EMAIL,
        areaServed: 'Worldwide',
        publishingPrinciples: EDITORIAL_GUIDELINES_URL,
        knowsAbout: ORGANIZATION_KNOWS_ABOUT,
        contactPoint: [
            {
                '@type': 'ContactPoint',
                contactType: 'customer support',
                email: SUPPORT_EMAIL,
                url: `${SITE_URL}/contact`,
                availableLanguage: ['English']
            }
        ]
    };

    if (sameAsList.length > 0) {
        orgSchema.sameAs = sameAsList;
    }

    return orgSchema;
}

/**
 * 2. WebSite Schema for the official Hangbug website
 */
export function buildWebSiteSchema() {
    return {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_HOME_URL,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        description: OFFICIAL_DESCRIPTION,
        inLanguage: 'en',
        about: {
            '@id': `${SITE_URL}/#organization`
        },
        publisher: {
            '@id': `${SITE_URL}/#organization`
        },
        potentialAction: {
            '@type': 'SearchAction',
            target: {
                '@type': 'EntryPoint',
                urlTemplate: `${SITE_URL}/technologies?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
        }
    };
}

/**
 * Derives default navigation breadcrumbs from a canonical path when explicit breadcrumbs are not passed.
 * @param {string} canonicalPath
 * @param {string} [pageTitle]
 */
export function deriveDefaultBreadcrumbs(canonicalPath = '/', pageTitle = '') {
    const cleanPath = !canonicalPath || canonicalPath === '/'
        ? '/'
        : (canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`).replace(/\/+$/, '');

    if (cleanPath === '/') {
        return [{ name: 'Home', path: '/' }];
    }

    const crumbs = [{ name: 'Home', path: '/' }];
    const segments = cleanPath.split('/').filter(Boolean);
    let currentPath = '';

    segments.forEach((seg, idx) => {
        currentPath += `/${seg}`;
        const isLast = idx === segments.length - 1;
        let label = DEFAULT_BREADCRUMB_LABELS[currentPath];
        if (!label) {
            if (isLast && pageTitle) {
                label = pageTitle.split(/[—|]/)[0].trim();
            } else {
                label = seg
                    .split('-')
                    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(' ');
            }
        }
        crumbs.push({ name: label, path: currentPath });
    });

    return crumbs;
}

/**
 * 4. BreadcrumbList Schema for navigation
 */
export function buildBreadcrumbListSchema(breadcrumbs = [], pageUrl = SITE_HOME_URL) {
    const normalizedPageUrl = normalizeCanonicalUrl(pageUrl);
    const validItems = Array.isArray(breadcrumbs) && breadcrumbs.length > 0
        ? breadcrumbs.filter(b => b && typeof b.name === 'string' && b.name.trim())
        : [{ name: 'Home', path: '/' }];

    return {
        '@type': 'BreadcrumbList',
        '@id': `${normalizedPageUrl}#breadcrumb`,
        itemListElement: validItems.map((crumb, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: crumb.name.trim(),
            item: normalizeCanonicalUrl(crumb.url || crumb.path || '/')
        }))
    };
}

/**
 * 3. WebPage Schema for important pages
 */
export function buildWebPageSchema({
    url = SITE_HOME_URL,
    title = OFFICIAL_TITLE,
    description = OFFICIAL_DESCRIPTION,
    image = LOGO_URL,
    breadcrumbId,
    mainEntityId,
    datePublished,
    dateModified
} = {}) {
    const pageUrl = normalizeCanonicalUrl(url);
    const schema = {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: {
            '@id': `${SITE_URL}/#website`
        },
        about: {
            '@id': `${SITE_URL}/#organization`
        },
        primaryImageOfPage: {
            '@type': 'ImageObject',
            url: image || LOGO_URL
        }
    };

    if (breadcrumbId) {
        schema.breadcrumb = { '@id': breadcrumbId };
    }
    if (mainEntityId) {
        schema.mainEntity = { '@id': mainEntityId };
    }
    if (datePublished) {
        schema.datePublished = datePublished;
    }
    if (dateModified) {
        schema.dateModified = dateModified;
    }

    return schema;
}

function normalizeImageUrl(imageUrl) {
    if (!imageUrl || typeof imageUrl !== 'string') return LOGO_URL;
    const trimmed = imageUrl.trim();
    if (!trimmed) return LOGO_URL;
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
        return trimmed;
    }
    if (trimmed.startsWith('/')) {
        return `${SITE_URL}${trimmed}`;
    }
    return `${SITE_URL}/${trimmed}`;
}

/**
 * 5. Article Schema strictly for genuine blog articles
 * Returns null if required genuine article fields (headline, datePublished) are absent.
 */
export function buildArticleSchema(article = {}) {
    if (!article || typeof article !== 'object') return null;
    const headline = typeof article.headline === 'string' ? article.headline.trim() : '';
    const datePublished = typeof article.datePublished === 'string' ? article.datePublished.trim() : '';

    if (!headline || !datePublished) {
        return null;
    }

    const pageUrl = normalizeCanonicalUrl(article.url || article.canonicalPath || '/');
    const resolvedImages = Array.isArray(article.image)
        ? article.image.filter(Boolean).map(normalizeImageUrl)
        : [normalizeImageUrl(article.image)];

    const schema = {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        url: pageUrl,
        mainEntityOfPage: {
            '@id': `${pageUrl}#webpage`
        },
        headline,
        description: article.description || headline,
        image: resolvedImages.length > 0 ? resolvedImages : [LOGO_URL],
        datePublished,
        dateModified: article.dateModified || datePublished,
        author: article.authorName
            ? {
                  '@type': article.authorType || 'Person',
                  name: article.authorName,
                  url: article.authorUrl || `${SITE_URL}/editorial-guidelines`
              }
            : {
                  '@id': `${SITE_URL}/#organization`
              },
        publisher: {
            '@id': `${SITE_URL}/#organization`
        },
        inLanguage: 'en'
    };

    if (article.articleSection) {
        schema.articleSection = article.articleSection;
    }
    if (article.keywords) {
        schema.keywords = Array.isArray(article.keywords) ? article.keywords.join(', ') : article.keywords;
    }
    if (typeof article.wordCount === 'number' && article.wordCount > 0) {
        schema.wordCount = article.wordCount;
    }
    if (article.articleBody) {
        schema.articleBody = article.articleBody;
    }
    if (Array.isArray(article.citations) && article.citations.length > 0) {
        const validCitations = article.citations
            .map(c => (typeof c === 'string' ? c : c?.url))
            .filter(u => typeof u === 'string' && u.startsWith('https://'));
        if (validCitations.length > 0) {
            schema.citation = validCitations;
        }
    }

    return schema;
}

/**
 * 6. SoftwareApplication Schema for the Hangbug application (or an individual Hangbug game module),
 * using only accurate, verifiable information and zero fabricated ratings, reviews, prices, or awards.
 */
export function buildSoftwareApplicationSchema(options = {}) {
    if (options && options.slug) {
        const gameUrl = normalizeCanonicalUrl(`/games/${options.slug}`);
        const gameTitle = options.name || options.title || 'Developer Game Challenge';
        return {
            '@type': 'SoftwareApplication',
            '@id': `${gameUrl}#application`,
            name: `${gameTitle} – Hangbug`,
            url: gameUrl,
            description:
                options.description ||
                'Interactive browser-based coding and typing challenge for software developers on Hangbug.',
            applicationCategory: 'EducationalApplication',
            applicationSubCategory: options.category || 'Coding & Typing Games',
            operatingSystem: options.operatingSystem || 'Web Browser',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD'
            },
            inLanguage: 'en',
            image: LOGO_URL,
            isPartOf: {
                '@id': `${SITE_URL}/#application`
            },
            author: {
                '@id': `${SITE_URL}/#organization`
            },
            publisher: {
                '@id': `${SITE_URL}/#organization`
            }
        };
    }

    return {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#application`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: SITE_HOME_URL,
        description: OFFICIAL_DESCRIPTION,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: BRAND_CATEGORY,
        operatingSystem: 'Web, Android',
        softwareVersion: APP_VERSION,
        identifier: ANDROID_PACKAGE_NAME,
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
        },
        inLanguage: 'en',
        image: LOGO_URL,
        featureList: [
            'Programming quizzes and technology knowledge testing with instant answer explanations',
            'Hands-on coding practice across published frontend, backend, database, and mobile tracks',
            'Interactive coding and developer typing games for debugging, logic, and SQL practice',
            'Quiz-based skill assessment with saved cross-platform progress and accuracy tracking',
            'Score-based completion certificates with unique verification IDs where currently supported'
        ],
        author: {
            '@id': `${SITE_URL}/#organization`
        },
        publisher: {
            '@id': `${SITE_URL}/#organization`
        }
    };
}

/**
 * 7. ProfilePage Schema only where appropriate (e.g., Developer Profile page)
 */
export function buildProfilePageSchema({
    url = `${SITE_URL}/dashboard/profile`,
    title = 'Developer Profile & Coding Credentials — Hangbug',
    description = 'Manage your personal information and view your developer quiz activity and skill mastery on HangBug.',
    breadcrumbId,
    profile = {}
} = {}) {
    const pageUrl = normalizeCanonicalUrl(url);
    const personEntity = {
        '@type': 'Person',
        '@id': `${pageUrl}#person`,
        name: profile.name || 'HangBug Developer',
        memberOf: {
            '@id': `${SITE_URL}/#organization`
        }
    };

    if (profile.role) {
        personEntity.jobTitle = profile.role;
    }
    if (profile.description) {
        personEntity.description = profile.description;
    }
    if (Array.isArray(profile.knowsAbout) && profile.knowsAbout.length > 0) {
        personEntity.knowsAbout = profile.knowsAbout;
    }

    const schema = {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#profilepage`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: {
            '@id': `${SITE_URL}/#website`
        },
        mainEntity: personEntity
    };

    if (breadcrumbId) {
        schema.breadcrumb = { '@id': breadcrumbId };
    }
    if (profile.dateCreated) {
        schema.dateCreated = profile.dateCreated;
    }

    return schema;
}

/**
 * ItemList Schema for visible collection pages (e.g., Technologies list, Games catalog)
 */
export function buildItemListSchema({ url = SITE_HOME_URL, name, description, items = [] } = {}) {
    if (!Array.isArray(items) || items.length === 0) return null;
    const pageUrl = normalizeCanonicalUrl(url);
    const validItems = items.filter(item => item && typeof item.name === 'string' && item.name.trim());
    if (validItems.length === 0) return null;

    return {
        '@type': 'ItemList',
        '@id': `${pageUrl}#itemlist`,
        name: name || 'HangBug Collection',
        ...(description ? { description } : {}),
        numberOfItems: validItems.length,
        itemListElement: validItems.map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.name.trim(),
            url: normalizeCanonicalUrl(item.url || item.path || pageUrl),
            ...(item.description ? { description: item.description } : {})
        }))
    };
}

/**
 * EducationalOccupationalCredential Schema for visible verified certificate pages
 */
export function buildCredentialSchema({ url = `${SITE_URL}/certificate/view`, credential = {} } = {}) {
    if (!credential || !credential.name) return null;
    const pageUrl = normalizeCanonicalUrl(url);
    return {
        '@type': 'EducationalOccupationalCredential',
        '@id': `${pageUrl}#credential`,
        name: credential.name,
        credentialCategory: credential.credentialCategory || 'Certificate of Completion',
        ...(credential.identifier ? { identifier: credential.identifier } : {}),
        ...(credential.description ? { description: credential.description } : {}),
        recognizedBy: {
            '@id': `${SITE_URL}/#organization`
        }
    };
}

/**
 * Course Schema strictly for qualifying structured educational offerings (multi-session technology learning tracks).
 */
export function buildCourseSchema({ url = SITE_HOME_URL, course = {} } = {}) {
    if (!course || typeof course !== 'object') return null;
    const name = typeof course.name === 'string' ? course.name.trim() : '';
    const description = typeof course.description === 'string' ? course.description.trim() : '';
    if (!name || !description) return null;

    const pageUrl = normalizeCanonicalUrl(course.url || url);
    const schema = {
        '@type': 'Course',
        '@id': `${pageUrl}#course`,
        name,
        description,
        url: pageUrl,
        inLanguage: 'en',
        isAccessibleForFree: true,
        provider: {
            '@id': `${SITE_URL}/#organization`
        },
        offers: {
            '@type': 'Offer',
            category: 'Free',
            price: '0',
            priceCurrency: 'USD'
        },
        hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'online',
            courseWorkload: course.courseWorkload || 'PT1H'
        }
    };

    if (course.educationalLevel) {
        schema.educationalLevel = course.educationalLevel;
    }
    if (Array.isArray(course.teaches) && course.teaches.length > 0) {
        schema.teaches = course.teaches.filter(Boolean);
    }
    if (course.about) {
        schema.about = course.about;
    }

    return schema;
}

/**
 * FAQPage Schema strictly for pages displaying visible, verified Q&A items.
 */
export function buildFaqPageSchema({ url = SITE_HOME_URL, faqs = [] } = {}) {
    if (!Array.isArray(faqs) || faqs.length === 0) return null;
    const validFaqs = faqs
        .filter(item => item && typeof item.question === 'string' && item.question.trim() && typeof item.answer === 'string' && item.answer.trim())
        .map(item => ({
            '@type': 'Question',
            name: item.question.trim(),
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer.trim()
            }
        }));
    if (validFaqs.length === 0) return null;
    const pageUrl = normalizeCanonicalUrl(url);
    return {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage: 'en',
        isPartOf: {
            '@id': `${SITE_URL}/#website`
        },
        mainEntity: validFaqs
    };
}

/**
 * Assembles a deduplicated JSON-LD @graph for a page configuration.
 */
export function buildPageStructuredData({
    title,
    description,
    canonicalPath = '/',
    ogImage = LOGO_URL,
    schemaType = 'WebPage',
    breadcrumbs,
    includeApplicationSchema = false,
    softwareApplication = null,
    article = null,
    course = null,
    profile = null,
    itemList = null,
    credential = null,
    faqs = null,
    datePublished,
    dateModified,
    disableStructuredData = false
} = {}) {
    if (disableStructuredData) {
        return null;
    }

    const pageUrl = normalizeCanonicalUrl(canonicalPath);
    const resolvedTitle = title || OFFICIAL_TITLE;
    const resolvedDescription = description || OFFICIAL_DESCRIPTION;

    const graph = [];

    // 1. Organization Schema
    graph.push(buildOrganizationSchema());

    // 2. WebSite Schema
    graph.push(buildWebSiteSchema());

    // 4. BreadcrumbList Schema
    const resolvedBreadcrumbs =
        Array.isArray(breadcrumbs) && breadcrumbs.length > 0
            ? breadcrumbs
            : deriveDefaultBreadcrumbs(canonicalPath, resolvedTitle);
    const breadcrumbSchema = buildBreadcrumbListSchema(resolvedBreadcrumbs, pageUrl);
    graph.push(breadcrumbSchema);

    // Optional primary entities
    let mainEntityId;

    // 6. SoftwareApplication Schema (platform-level or game-specific)
    if (includeApplicationSchema || canonicalPath === '/') {
        const appSchema = buildSoftwareApplicationSchema();
        graph.push(appSchema);
        mainEntityId = appSchema['@id'];
    }

    if (softwareApplication && typeof softwareApplication === 'object') {
        if (!graph.some(n => n['@id'] === `${SITE_URL}/#application`)) {
            graph.push(buildSoftwareApplicationSchema());
        }
        const gameAppSchema = buildSoftwareApplicationSchema(softwareApplication);
        graph.push(gameAppSchema);
        mainEntityId = gameAppSchema['@id'];
    }

    // Collection ItemList if present on page
    if (itemList && Array.isArray(itemList.items) && itemList.items.length > 0) {
        const itemListNode = buildItemListSchema({
            url: pageUrl,
            name: itemList.name || resolvedTitle,
            description: itemList.description || resolvedDescription,
            items: itemList.items
        });
        if (itemListNode) {
            graph.push(itemListNode);
            if (!mainEntityId) {
                mainEntityId = itemListNode['@id'];
            }
        }
    }

    // Course Schema strictly for qualifying structured educational tracks
    if (course && typeof course === 'object' && course.name) {
        const courseNode = buildCourseSchema({ url: pageUrl, course });
        if (courseNode) {
            graph.push(courseNode);
            if (!mainEntityId) {
                mainEntityId = courseNode['@id'];
            }
        }
    }

    // Verified Certificate Credential if present on page
    if (credential && typeof credential === 'object' && credential.name) {
        const credentialNode = buildCredentialSchema({ url: pageUrl, credential });
        if (credentialNode) {
            graph.push(credentialNode);
            mainEntityId = credentialNode['@id'];
        }
    }

    // FAQPage Schema only when visible Q&A items are supplied
    if (Array.isArray(faqs) && faqs.length > 0) {
        const faqNode = buildFaqPageSchema({ url: pageUrl, faqs });
        if (faqNode) {
            graph.push(faqNode);
        }
    }

    // 5. Article Schema strictly for genuine blog articles
    const articleNode =
        (schemaType === 'Article' || article) && article
            ? buildArticleSchema({
                  ...article,
                  url: pageUrl,
                  description: article.description || resolvedDescription,
                  image: article.image || ogImage || LOGO_URL
              })
            : null;

    if (articleNode) {
        mainEntityId = articleNode['@id'];
        graph.push(
            buildWebPageSchema({
                url: pageUrl,
                title: resolvedTitle,
                description: resolvedDescription,
                image: ogImage || LOGO_URL,
                breadcrumbId: breadcrumbSchema['@id'],
                mainEntityId,
                datePublished: article.datePublished || datePublished,
                dateModified: article.dateModified || dateModified
            })
        );
        graph.push(articleNode);
    } else if (schemaType === 'ProfilePage' || profile) {
        // 7. ProfilePage Schema where appropriate
        graph.push(
            buildProfilePageSchema({
                url: pageUrl,
                title: resolvedTitle,
                description: resolvedDescription,
                breadcrumbId: breadcrumbSchema['@id'],
                profile: profile || {}
            })
        );
    } else {
        // 3. WebPage Schema for important pages
        graph.push(
            buildWebPageSchema({
                url: pageUrl,
                title: resolvedTitle,
                description: resolvedDescription,
                image: ogImage || LOGO_URL,
                breadcrumbId: breadcrumbSchema['@id'],
                mainEntityId,
                datePublished,
                dateModified
            })
        );
    }

    // Deduplicate nodes by @id to prevent any duplicate schema markup
    const seenIds = new Set();
    const deduplicatedGraph = [];
    for (const node of graph) {
        if (!node || typeof node !== 'object') continue;
        const id = node['@id'];
        if (id) {
            if (seenIds.has(id)) continue;
            seenIds.add(id);
        }
        deduplicatedGraph.push(node);
    }

    return {
        '@context': 'https://schema.org',
        '@graph': deduplicatedGraph
    };
}

/**
 * Recursively checks an object for forbidden fabricated keys (ratings, reviews, prices, awards).
 */
function findForbiddenKeys(obj, path = '') {
    const violations = [];
    if (!obj || typeof obj !== 'object') return violations;

    if (Array.isArray(obj)) {
        obj.forEach((item, idx) => {
            violations.push(...findForbiddenKeys(item, `${path}[${idx}]`));
        });
        return violations;
    }

    for (const [key, value] of Object.entries(obj)) {
        const currentPath = path ? `${path}.${key}` : key;
        if (FORBIDDEN_FABRICATED_KEYS.has(key)) {
            violations.push(currentPath);
        }
        if (value && typeof value === 'object') {
            violations.push(...findForbiddenKeys(value, currentPath));
        }
    }
    return violations;
}

/**
 * Validates a JSON-LD structured data payload before injection or deployment.
 * @param {object} jsonLd
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateStructuredData(jsonLd) {
    const errors = [];

    if (!jsonLd || typeof jsonLd !== 'object') {
        return { valid: false, errors: ['Structured data payload must be a non-null object.'] };
    }

    try {
        const serialized = JSON.stringify(jsonLd);
        JSON.parse(serialized);
    } catch (err) {
        errors.push(`Invalid JSON serialization: ${err.message}`);
    }

    if (jsonLd['@context'] !== 'https://schema.org') {
        errors.push(`Invalid @context: expected "https://schema.org", received "${jsonLd['@context']}".`);
    }

    if (!Array.isArray(jsonLd['@graph']) || jsonLd['@graph'].length === 0) {
        errors.push('@graph must be a non-empty array of Schema.org entities.');
        return { valid: false, errors };
    }

    const ids = new Set();
    for (const node of jsonLd['@graph']) {
        if (!node || typeof node !== 'object') {
            errors.push('Every @graph entry must be an object.');
            continue;
        }
        if (!node['@type'] || typeof node['@type'] !== 'string') {
            errors.push(`Graph node missing valid string @type: ${JSON.stringify(node)}`);
        }
        if (!node['@id'] || typeof node['@id'] !== 'string') {
            errors.push(`Graph node (${node['@type']}) missing valid string @id.`);
        } else {
            if (ids.has(node['@id'])) {
                errors.push(`Duplicate @id detected in @graph: ${node['@id']}`);
            }
            ids.add(node['@id']);
        }

        if (node['@type'] === 'Organization') {
            if (!node.name || typeof node.name !== 'string') {
                errors.push('Organization schema must include a valid name.');
            }
            if (node.url !== SITE_HOME_URL) {
                errors.push(`Organization url must be ${SITE_HOME_URL}`);
            }
            const logoUrl = typeof node.logo === 'string' ? node.logo : node.logo?.url;
            if (logoUrl !== LOGO_URL) {
                errors.push(`Organization logo url must be ${LOGO_URL}`);
            }
            if (!node.description || typeof node.description !== 'string') {
                errors.push('Organization schema must include a description.');
            }
        }

        if (node['@type'] === 'WebSite') {
            if (!node.name || typeof node.name !== 'string') {
                errors.push('WebSite schema must include a valid name.');
            }
            if (node.url !== SITE_HOME_URL) {
                errors.push(`WebSite url must be ${SITE_HOME_URL}`);
            }
            if (!node.publisher || node.publisher['@id'] !== `${SITE_URL}/#organization`) {
                errors.push(`WebSite publisher must reference ${SITE_URL}/#organization`);
            }
        }

        if (node['@type'] === 'BreadcrumbList') {
            if (!Array.isArray(node.itemListElement) || node.itemListElement.length === 0) {
                errors.push('BreadcrumbList must contain non-empty itemListElement array.');
            } else {
                node.itemListElement.forEach((item, idx) => {
                    if (item['@type'] !== 'ListItem' || item.position !== idx + 1 || !item.name || !item.item) {
                        errors.push(`Invalid BreadcrumbList ListItem at index ${idx}.`);
                    }
                });
            }
        }

        if (node['@type'] === 'Article') {
            if (!node.headline || !node.datePublished) {
                errors.push('Article schema requires headline and datePublished.');
            }
            if (!node.author) {
                errors.push('Article schema requires an author.');
            }
            if (!node.publisher) {
                errors.push('Article schema requires a publisher.');
            }
        }

        if (node['@type'] === 'Course') {
            if (!node.name || !node.description) {
                errors.push('Course schema requires name and description.');
            }
            if (!node.provider) {
                errors.push('Course schema requires a provider.');
            }
        }

        if (node['@type'] === 'ProfilePage') {
            if (!node.mainEntity || node.mainEntity['@type'] !== 'Person' || !node.mainEntity.name) {
                errors.push('ProfilePage schema requires a Person mainEntity with a name.');
            }
        }

        if (node['@type'] === 'FAQPage') {
            if (!Array.isArray(node.mainEntity) || node.mainEntity.length === 0) {
                errors.push('FAQPage schema must contain a non-empty mainEntity Question array.');
            } else {
                node.mainEntity.forEach((q, idx) => {
                    if (
                        q['@type'] !== 'Question' ||
                        !q.name ||
                        !q.acceptedAnswer ||
                        q.acceptedAnswer['@type'] !== 'Answer' ||
                        !q.acceptedAnswer.text
                    ) {
                        errors.push(`Invalid FAQPage Question at index ${idx}.`);
                    }
                });
            }
        }
    }

    const forbidden = findForbiddenKeys(jsonLd);
    if (forbidden.length > 0) {
        errors.push(`Forbidden fabricated schema fields found: ${forbidden.join(', ')}`);
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Injects or updates the single JSON-LD script element in document.head,
 * removing any duplicate application/ld+json script elements.
 */
export function injectStructuredData(jsonLd) {
    if (typeof document === 'undefined' || !document.head) return false;

    const allScripts = Array.from(document.head.querySelectorAll('script[type="application/ld+json"]'));
    let targetScript = document.getElementById(JSONLD_SCRIPT_ID);

    // Remove any duplicate or unmanaged JSON-LD script tags
    for (const script of allScripts) {
        if (script !== targetScript) {
            script.parentNode?.removeChild(script);
        }
    }

    if (!jsonLd) {
        if (targetScript) {
            targetScript.parentNode?.removeChild(targetScript);
        }
        return false;
    }

    const validation = validateStructuredData(jsonLd);
    if (!validation.valid) {
        console.warn('[HangBug SEO] Structured data validation failed:', validation.errors);
        return false;
    }

    if (!targetScript) {
        targetScript = document.createElement('script');
        targetScript.setAttribute('id', JSONLD_SCRIPT_ID);
        targetScript.setAttribute('type', 'application/ld+json');
        document.head.appendChild(targetScript);
    }

    targetScript.textContent = JSON.stringify(jsonLd);
    return true;
}
