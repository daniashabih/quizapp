import React from 'react';

export const EXTENSION_BY_LANG = {
    javascript: 'snippet.js',
    js: 'snippet.js',
    typescript: 'snippet.ts',
    ts: 'snippet.ts',
    react: 'Component.jsx',
    nextjs: 'page.jsx',
    python: 'snippet.py',
    sql: 'query.sql',
    mysql: 'query.sql',
    postgresql: 'query.sql',
    mongodb: 'pipeline.js',
    csharp: 'Program.cs',
    'c#': 'Program.cs',
    php: 'index.php',
    laravel: 'Controller.php',
    nodejs: 'server.js',
    express: 'routes.js',
    dart: 'main.dart',
    flutter: 'widget.dart',
    'android-development': 'MainActivity.kt',
    html: 'index.html',
    'html-css': 'index.html',
    css: 'styles.css',
    bootstrap: 'layout.html',
    jquery: 'script.js',
    java: 'Main.java',
    dsa: 'algorithm.js',
    oop: 'classes.cs',
    'programming-logic': 'logic.js',
    'full-stack': 'app.js',
    'web-fundamentals': 'http.js',
    'agile-devops': 'pipeline.yml'
};

export function getExtensionForTech(techOrLang, fallback = 'snippet.code') {
    const key = String(techOrLang || '').toLowerCase().trim();
    return EXTENSION_BY_LANG[key] || fallback;
}

const CODE_TOKEN_REGEX = /(\/\/[^\n]*|#[^\n]*|--[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b(?:async|await|function|const|let|var|return|import|from|export|default|for|foreach|in|if|else|elif|def|print|while|do|switch|case|break|continue|class|struct|record|interface|enum|namespace|public|private|protected|internal|static|readonly|virtual|override|abstract|sealed|void|using|new|try|catch|finally|throw|when|true|false|null|undefined|None|True|False|lambda|with|as|yield|SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|JOIN|INNER|LEFT|RIGHT|ON|AS|COUNT|SUM|AVG|MIN|MAX|INTO|VALUES|INSERT|UPDATE|DELETE|AND|OR|NOT|NULL|DISTINCT|CASE|END|THEN)\b|\b(?:Promise|Array|Object|Console|Math|Convert|Exception|Program|List|Dictionary|Task|IReadOnlyList|CancellationToken|Expression|Func|Action|Widget|StatelessWidget|StatefulWidget|BuildContext|Future|Stream|Container|Text|string|int|double|float|decimal|bool|char|long|byte|object|var|final)\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS_SET = new Set([
    'async', 'await', 'function', 'const', 'let', 'var', 'return', 'import', 'from',
    'export', 'default', 'for', 'foreach', 'in', 'if', 'else', 'elif', 'def', 'print', 'while', 'do',
    'switch', 'case', 'break', 'continue', 'class', 'struct', 'record', 'interface', 'enum',
    'namespace', 'public', 'private', 'protected', 'internal', 'static', 'readonly',
    'virtual', 'override', 'abstract', 'sealed', 'void', 'using', 'new', 'try', 'catch',
    'finally', 'throw', 'when', 'true', 'false', 'null', 'undefined', 'None', 'True', 'False',
    'lambda', 'with', 'as', 'yield',
    'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT',
    'JOIN', 'INNER', 'LEFT', 'RIGHT', 'ON', 'AS', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
    'INTO', 'VALUES', 'INSERT', 'UPDATE', 'DELETE', 'AND', 'OR', 'NOT', 'NULL', 'DISTINCT',
    'CASE', 'END', 'THEN'
]);

const TYPES_SET = new Set([
    'Promise', 'Array', 'Object', 'Console', 'Math', 'Convert', 'Exception', 'Program',
    'List', 'Dictionary', 'Task', 'IReadOnlyList', 'CancellationToken', 'Expression',
    'Func', 'Action', 'Widget', 'StatelessWidget', 'StatefulWidget', 'BuildContext',
    'Future', 'Stream', 'Container', 'Text',
    'string', 'int', 'double', 'float', 'decimal', 'bool', 'char', 'long', 'byte', 'object', 'final'
]);

/**
 * Multi-language syntax highlighter tailored to Hangbug's dark emerald IDE surface (#0C1512).
 */
export function highlightCodeText(text, keyPrefix = 'tok') {
    if (!text) return null;
    const parts = [];
    let lastIndex = 0;
    let match;
    let partIdx = 0;

    CODE_TOKEN_REGEX.lastIndex = 0;
    while ((match = CODE_TOKEN_REGEX.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        let className = 'text-[#E1E3E0]';
        if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--') || token.startsWith('/*')) {
            className = 'text-[#7EB7A0] italic';
        } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
            className = 'text-[#F4C983]';
        } else if (KEYWORDS_SET.has(token)) {
            className = 'text-[#99D3BA] font-semibold';
        } else if (TYPES_SET.has(token)) {
            className = 'text-[#8ECAE6]';
        } else if (/^\d/.test(token)) {
            className = 'text-[#F4C983]';
        }
        parts.push(
            <span key={`${keyPrefix}_${partIdx++}`} className={className}>
                {token}
            </span>
        );
        lastIndex = CODE_TOKEN_REGEX.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts;
}
