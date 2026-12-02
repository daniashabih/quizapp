import coreGuides from '../../api/_data/technologyGeoGuidesCore.json';
import extendedGuides from '../../api/_data/technologyGeoGuidesExtended.json';

export const TECHNOLOGY_GEO_GUIDES = {
    ...coreGuides,
    ...extendedGuides
};

const SLUG_ALIASES = {
    html5: 'html',
    css3: 'css',
    js: 'javascript',
    reactjs: 'react',
    'react.js': 'react',
    ts: 'typescript',
    'next.js': 'nextjs',
    next: 'nextjs',
    tailwind: 'tailwindcss',
    'tailwind-css': 'tailwindcss',
    angularjs: 'angular',
    vuejs: 'vue',
    'vue.js': 'vue',
    fundamentals: 'programming-fundamentals',
    'programming-logic': 'programming-fundamentals'
};

export function getTechnologyGeoGuide(slug = '') {
    if (!slug || typeof slug !== 'string') return null;
    const key = slug.trim().toLowerCase();
    const resolved = SLUG_ALIASES[key] || key;
    return TECHNOLOGY_GEO_GUIDES[resolved] || null;
}

export default TECHNOLOGY_GEO_GUIDES;
