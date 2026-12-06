/**
 * Server-Side & Pre-render HTML Renderer for Hangbug Answer Engine Optimization (AEO)
 * Question Pages (/questions and /questions/:slug).
 *
 * Outputs complete, visible, accessible HTML consistent with the React components,
 * plus valid Schema.org JSON-LD (Article, BreadcrumbList, Organization, WebSite, ItemList).
 */

const {
    BASE_URL,
    SITE_HOME_URL,
    DEFAULT_LOGO_URL,
    escapeAttr,
    escapeText,
    normalizeCanonicalUrl,
    applyHeadMetadata,
    renderStaticNavbarHtml,
    renderStaticFooterHtml,
    buildOrganizationNode,
    buildWebSiteNode,
    buildBreadcrumbListNode
} = require('./blogSeoRenderer');
const {
    AEO_TRACKS,
    AEO_QUESTIONS,
    getRelatedAeoQuestions
} = require('../_data/aeoQuestionsData');
const { PAGE_FAQS } = require('../_data/aeoFaqData');

const QUESTIONS_HUB_TITLE = 'Programming Q&A: Free Interactive Quiz Practice | Hangbug';
const QUESTIONS_HUB_DESCRIPTION = 'Direct answers, code examples, and free interactive quizzes for HTML, CSS, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Dart, Node.js, and C#.';

function countWordsInQuestion(q) {
    const parts = [
        q.question,
        q.directAnswer,
        ...(q.keyTakeaways || []),
        ...(q.detailedExplanation || []).flatMap(s => [
            s.heading,
            ...(s.paragraphs || []),
            ...(s.comparisonTable?.rows || []).flat()
        ]),
        q.practicalExample,
        q.codeExample?.code || ''
    ];
    return parts
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean).length;
}

function buildQuestionDetailStructuredData(questionObj) {
    const canonicalPath = `/questions/${questionObj.slug}`;
    const pageUrl = normalizeCanonicalUrl(canonicalPath);
    const wordCount = countWordsInQuestion(questionObj);

    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Programming Q&A', path: '/questions' },
        { name: questionObj.question, path: canonicalPath }
    ];

    const breadcrumbNode = buildBreadcrumbListNode(breadcrumbs, pageUrl);

    const articleNode = {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        url: pageUrl,
        mainEntityOfPage: {
            '@id': `${pageUrl}#webpage`
        },
        headline: questionObj.question,
        description: questionObj.seoDescription || questionObj.directAnswer,
        image: [DEFAULT_LOGO_URL],
        datePublished: questionObj.publishedAt || '2026-11-28T09:00:00.000Z',
        dateModified: questionObj.updatedAt || questionObj.publishedAt || '2026-12-01T10:00:00.000Z',
        author: {
            '@id': `${BASE_URL}/#organization`
        },
        publisher: {
            '@id': `${BASE_URL}/#organization`
        },
        articleSection: questionObj.track || 'Programming Q&A',
        keywords: Array.isArray(questionObj.keywords) ? questionObj.keywords.join(', ') : '',
        wordCount,
        inLanguage: 'en'
    };

    const webPageNode = {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: questionObj.seoTitle || `${questionObj.question} | Hangbug`,
        description: questionObj.seoDescription || questionObj.directAnswer,
        inLanguage: 'en',
        isPartOf: {
            '@id': `${BASE_URL}/#website`
        },
        about: {
            '@id': `${BASE_URL}/#organization`
        },
        primaryImageOfPage: {
            '@type': 'ImageObject',
            url: DEFAULT_LOGO_URL
        },
        breadcrumb: {
            '@id': breadcrumbNode['@id']
        },
        mainEntity: {
            '@id': articleNode['@id']
        },
        datePublished: articleNode.datePublished,
        dateModified: articleNode.dateModified
    };

    return {
        '@context': 'https://schema.org',
        '@graph': [
            buildOrganizationNode(),
            buildWebSiteNode(),
            breadcrumbNode,
            webPageNode,
            articleNode
        ]
    };
}

function buildQuestionsHubStructuredData(questions = AEO_QUESTIONS) {
    const pageUrl = normalizeCanonicalUrl('/questions');
    const breadcrumbNode = buildBreadcrumbListNode(
        [
            { name: 'Home', path: '/' },
            { name: 'Programming Q&A', path: '/questions' }
        ],
        pageUrl
    );

    const itemListNode = {
        '@type': 'ItemList',
        '@id': `${pageUrl}#itemlist`,
        name: 'Hangbug Programming Questions & Direct Answers',
        description: QUESTIONS_HUB_DESCRIPTION,
        numberOfItems: questions.length,
        itemListElement: questions.map((q, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: q.question,
            url: normalizeCanonicalUrl(`/questions/${q.slug}`),
            description: q.directAnswer
        }))
    };

    const webPageNode = {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: QUESTIONS_HUB_TITLE,
        description: QUESTIONS_HUB_DESCRIPTION,
        inLanguage: 'en',
        isPartOf: {
            '@id': `${BASE_URL}/#website`
        },
        about: {
            '@id': `${BASE_URL}/#organization`
        },
        primaryImageOfPage: {
            '@type': 'ImageObject',
            url: DEFAULT_LOGO_URL
        },
        breadcrumb: {
            '@id': breadcrumbNode['@id']
        },
        mainEntity: {
            '@id': itemListNode['@id']
        }
    };

    return {
        '@context': 'https://schema.org',
        '@graph': [
            buildOrganizationNode(),
            buildWebSiteNode(),
            breadcrumbNode,
            itemListNode,
            webPageNode
        ]
    };
}

function renderComparisonTableHtml(table) {
    if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows)) return '';
    return `
      <div style="overflow-x:auto;margin:16px 0;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr>
              ${table.headers.map(h => `<th scope="col" style="text-align:left;padding:10px 12px;border:1px solid #d5ddd8;background:#f4f7f5;font-weight:700;">${escapeText(h)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${table.rows.map(row => `<tr>${row.map((cell, cIdx) => cIdx === 0 ? `<th scope="row" style="text-align:left;padding:10px 12px;border:1px solid #d5ddd8;font-weight:600;">${escapeText(cell)}</th>` : `<td style="padding:10px 12px;border:1px solid #d5ddd8;">${escapeText(cell)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
}

function renderCompleteQuestionDetailHtml(baseTemplate, questionObj, publishedBlogArticles = []) {
    const canonicalPath = `/questions/${questionObj.slug}`;
    const canonicalUrl = normalizeCanonicalUrl(canonicalPath);
    const jsonLd = buildQuestionDetailStructuredData(questionObj);
    const related = getRelatedAeoQuestions(questionObj, 4);

    const sectionsHtml = (questionObj.detailedExplanation || []).map(sec => `
      <section style="margin:28px 0;">
        <h2 style="font-size:22px;font-weight:800;margin-bottom:12px;">${escapeText(sec.heading)}</h2>
        ${(sec.paragraphs || []).map(p => `<p style="line-height:1.75;margin-bottom:12px;">${escapeText(p)}</p>`).join('\n')}
        ${sec.comparisonTable ? renderComparisonTableHtml(sec.comparisonTable) : ''}
      </section>
    `).join('\n');

    const codeHtml = questionObj.codeExample
        ? `
          <section style="margin:28px 0;">
            <h2 style="font-size:22px;font-weight:800;margin-bottom:10px;">Code Example: ${escapeText(questionObj.codeExample.title)}</h2>
            <pre style="background:#0f172a;color:#e2e8f0;padding:16px;border-radius:14px;overflow-x:auto;font-size:13px;line-height:1.6;"><code class="language-${escapeAttr(questionObj.codeExample.language || 'text')}">${escapeText(questionObj.codeExample.code)}</code></pre>
            ${questionObj.codeExample.output ? `<p style="margin-top:10px;font-size:14px;"><strong>Expected Result:</strong> ${escapeText(questionObj.codeExample.output)}</p>` : ''}
          </section>
        `
        : '';

    const practiceLinksHtml = Array.isArray(questionObj.practiceLinks) && questionObj.practiceLinks.length > 0
        ? `
          <section style="margin:28px 0;padding:20px;border-radius:16px;border:1px solid #d5ddd8;background:#f8faf9;">
            <h2 style="font-size:20px;font-weight:800;margin-bottom:10px;">Practice ${escapeText(questionObj.track)} on Hangbug</h2>
            <p style="margin-bottom:12px;">Reinforce what you learned with interactive quizzes, hands-on coding games, and step-by-step developer tutorials:</p>
            <ul style="display:flex;flex-wrap:wrap;gap:12px;list-style:none;padding:0;margin:0;">
              ${questionObj.practiceLinks.map(l => `<li><a href="${escapeAttr(l.to)}" style="font-weight:700;color:#193d35;text-decoration:underline;">${escapeText(l.label)}</a></li>`).join('\n')}
            </ul>
          </section>
        `
        : '';

    const relatedHtml = related.length > 0
        ? `
          <section aria-labelledby="related-questions-heading" style="margin:32px 0;padding-top:24px;border-top:1px solid #d5ddd8;">
            <h2 id="related-questions-heading" style="font-size:22px;font-weight:800;margin-bottom:14px;">Related Programming Questions</h2>
            <ul style="list-style:none;padding:0;margin:0;display:grid;gap:14px;">
              ${related.map(r => `
                <li style="padding:14px;border:1px solid #d5ddd8;border-radius:12px;">
                  <h3 style="font-size:16px;font-weight:700;margin:0 0 6px 0;">
                    <a href="/questions/${escapeAttr(r.slug)}" style="color:#193d35;text-decoration:none;">${escapeText(r.question)}</a>
                  </h3>
                  <p style="font-size:14px;margin:0;line-height:1.6;">${escapeText(r.directAnswer)}</p>
                </li>
              `).join('\n')}
            </ul>
          </section>
        `
        : '';

    const bodyHtml = `
      ${renderStaticNavbarHtml({ activeNav: 'questions' })}
      <main id="aeo-question-content" style="max-width:860px;margin:0 auto;padding:96px 20px 48px 20px;font-family:system-ui,-apple-system,sans-serif;">
        <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px;">
          <a href="/">Home</a> / <a href="/questions">Programming Q&amp;A</a> / <span>${escapeText(questionObj.track)}</span>
        </nav>

        <article>
          <header style="margin-bottom:24px;">
            <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#193d35;margin-bottom:8px;">
              ${escapeText(questionObj.track)} &bull; ${escapeText(questionObj.difficulty || 'Beginner')} &bull; ${questionObj.readingTimeMinutes || 4} min read${questionObj.updatedAt ? ` &bull; Updated <time datetime="${escapeAttr(questionObj.updatedAt)}">${escapeText(String(questionObj.updatedAt).slice(0, 10))}</time>` : ''}
            </p>
            <h1 style="font-size:34px;font-weight:900;line-height:1.2;margin:0 0 18px 0;">${escapeText(questionObj.question)}</h1>

            <section aria-label="Direct Answer" style="padding:20px;border-radius:16px;background:#f3f7f5;border-left:4px solid #193d35;">
              <p style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#193d35;margin:0 0 8px 0;">Direct Answer</p>
              <p style="font-size:16px;line-height:1.7;margin:0;">${escapeText(questionObj.directAnswer)}</p>
            </section>
          </header>

          ${Array.isArray(questionObj.keyTakeaways) && questionObj.keyTakeaways.length > 0 ? `
            <section style="margin:24px 0;">
              <h2 style="font-size:20px;font-weight:800;margin-bottom:10px;">Key Takeaways</h2>
              <ul style="padding-left:20px;line-height:1.7;">
                ${questionObj.keyTakeaways.map(item => `<li style="margin-bottom:6px;">${escapeText(item)}</li>`).join('\n')}
              </ul>
            </section>
          ` : ''}

          ${sectionsHtml}

          ${questionObj.practicalExample ? `
            <section style="margin:28px 0;">
              <h2 style="font-size:22px;font-weight:800;margin-bottom:10px;">Practical Real-World Example</h2>
              <p style="line-height:1.75;">${escapeText(questionObj.practicalExample)}</p>
            </section>
          ` : ''}

          ${codeHtml}
          ${practiceLinksHtml}
          ${relatedHtml}
        </article>
      </main>
      ${renderStaticFooterHtml(publishedBlogArticles)}
    `;

    return applyHeadMetadata(baseTemplate, {
        title: questionObj.seoTitle || `${questionObj.question} | Hangbug`,
        description: questionObj.seoDescription || questionObj.directAnswer,
        canonicalUrl,
        ogType: 'article',
        ogImage: DEFAULT_LOGO_URL,
        ogImageAlt: `${questionObj.question} — Hangbug Programming Q&A`,
        articleMeta: {
            datePublished: questionObj.publishedAt,
            dateModified: questionObj.updatedAt || questionObj.publishedAt,
            section: questionObj.track,
            tags: Array.isArray(questionObj.keywords) ? questionObj.keywords : []
        },
        jsonLd,
        bodyHtml
    });
}

function renderCompleteQuestionsHubHtml(baseTemplate, publishedBlogArticles = []) {
    const canonicalUrl = normalizeCanonicalUrl('/questions');
    const jsonLd = buildQuestionsHubStructuredData(AEO_QUESTIONS);
    const faqs = PAGE_FAQS.questions || [];

    const tracksWithoutAll = AEO_TRACKS.filter(t => t.id !== 'all');
    const groupedHtml = tracksWithoutAll.map(track => {
        const items = AEO_QUESTIONS.filter(q => q.trackId === track.id);
        if (items.length === 0) return '';
        return `
          <section style="margin:32px 0;">
            <h2 style="font-size:24px;font-weight:800;margin-bottom:14px;">${escapeText(track.label)} Questions</h2>
            <div style="display:grid;gap:14px;">
              ${items.map(q => `
                <article style="padding:18px;border:1px solid #d5ddd8;border-radius:14px;">
                  <h3 style="font-size:18px;font-weight:800;margin:0 0 8px 0;">
                    <a href="/questions/${escapeAttr(q.slug)}" style="color:#193d35;text-decoration:none;">${escapeText(q.question)}</a>
                  </h3>
                  <p style="font-size:14px;line-height:1.65;margin:0 0 10px 0;">${escapeText(q.directAnswer)}</p>
                  <a href="/questions/${escapeAttr(q.slug)}" style="font-size:13px;font-weight:700;color:#193d35;">Read full answer &amp; example &rarr;</a>
                </article>
              `).join('\n')}
            </div>
          </section>
        `;
    }).join('\n');

    const faqHtml = faqs.length > 0
        ? `
          <section style="margin:36px 0;padding-top:24px;border-top:1px solid #d5ddd8;">
            <h2 style="font-size:24px;font-weight:800;margin-bottom:14px;">Programming Q&amp;A Frequently Asked Questions</h2>
            ${faqs.map(item => `
              <div style="margin-bottom:16px;">
                <h3 style="font-size:16px;font-weight:700;margin:0 0 6px 0;">${escapeText(item.question)}</h3>
                <p style="font-size:14px;line-height:1.65;margin:0;">${escapeText(item.answer)}</p>
              </div>
            `).join('\n')}
          </section>
        `
        : '';

    const bodyHtml = `
      ${renderStaticNavbarHtml({ activeNav: 'questions' })}
      <main id="aeo-questions-hub" style="max-width:980px;margin:0 auto;padding:96px 20px 48px 20px;font-family:system-ui,-apple-system,sans-serif;">
        <header style="margin-bottom:28px;">
          <h1 style="font-size:36px;font-weight:900;line-height:1.18;margin:0 0 12px 0;">Programming Questions &amp; Direct Answers</h1>
          <p style="font-size:16px;line-height:1.7;margin:0;max-width:740px;">
            Get clear, accurate direct answers, side-by-side comparisons, and runnable code examples across HTML, CSS, JavaScript, React.js, PHP, Laravel, MySQL, MongoDB, Python, Dart, Flutter, Node.js, C#, and coding interview preparation—linked directly to Hangbug interactive quizzes and coding games.
          </p>
        </header>
        ${groupedHtml}
        ${faqHtml}
      </main>
      ${renderStaticFooterHtml(publishedBlogArticles)}
    `;

    return applyHeadMetadata(baseTemplate, {
        title: QUESTIONS_HUB_TITLE,
        description: QUESTIONS_HUB_DESCRIPTION,
        canonicalUrl,
        ogType: 'website',
        ogImage: DEFAULT_LOGO_URL,
        ogImageAlt: 'Hangbug Programming Questions & Direct Answers Hub',
        jsonLd,
        bodyHtml
    });
}

module.exports = {
    QUESTIONS_HUB_TITLE,
    QUESTIONS_HUB_DESCRIPTION,
    countWordsInQuestion,
    buildQuestionDetailStructuredData,
    buildQuestionsHubStructuredData,
    renderCompleteQuestionDetailHtml,
    renderCompleteQuestionsHubHtml
};
