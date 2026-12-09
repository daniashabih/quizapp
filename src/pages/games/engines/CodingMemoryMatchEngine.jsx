import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Grid2x2, Code2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const TECH_MEMORY_PAIRS = {
    react: [
        { id: '1', term: 'useState', match: 'Component State' },
        { id: '2', term: 'useEffect', match: 'Side Effects Lifecycle' },
        { id: '3', term: 'useMemo', match: 'Memoized Result' },
        { id: '4', term: 'useCallback', match: 'Memoized Function' },
        { id: '5', term: 'Props', match: 'Parent-to-Child Inputs' },
        { id: '6', term: 'JSX', match: 'Syntax Extension for JS' },
        { id: '7', term: 'Virtual DOM', match: 'In-Memory React Tree' },
        { id: '8', term: 'Context', match: 'Global State Delivery' },
        { id: '9', term: 'useRef', match: 'Mutable DOM Ref' },
        { id: '10', term: 'Suspense', match: 'Async Render Boundary' }
    ],
    javascript: [
        { id: '1', term: 'Closure', match: 'Function + Lexical Scope' },
        { id: '2', term: 'Hoisting', match: 'Declarations Moved Up' },
        { id: '3', term: 'Event Loop', match: 'Concurrency Task Queue' },
        { id: '4', term: 'Promise', match: 'Eventual Async Result' },
        { id: '5', term: 'Prototype', match: 'Inheritance Chain' },
        { id: '6', term: 'Strict Mode', match: 'Prevents Silent Errors' },
        { id: '7', term: 'Currying', match: 'Unary Function Chain' },
        { id: '8', term: 'Idempotent', match: 'Same Output on Repeats' },
        { id: '9', term: 'Debounce', match: 'Delays Rapid Triggers' },
        { id: '10', term: 'Destructure', match: 'Unpack Object Fields' }
    ],
    python: [
        { id: '1', term: 'Comprehension', match: 'Compact List Creation' },
        { id: '2', term: 'Decorator', match: 'Wrap Function Logic' },
        { id: '3', term: 'Generator', match: 'Lazy Yield Execution' },
        { id: '4', term: 'Dunder', match: 'Double Underscore Method' },
        { id: '5', term: 'GIL', match: 'Global Interpreter Lock' },
        { id: '6', term: 'Tuple', match: 'Immutable Sequence' },
        { id: '7', term: 'Dictionary', match: 'Hash Map Key-Values' },
        { id: '8', term: 'Lambda', match: 'Anonymous Inline Function' },
        { id: '9', term: 'Context Mgr', match: 'With Resource Cleanup' },
        { id: '10', term: 'Slicing', match: 'Subsequence Extraction' }
    ],
    csharp: [
        { id: '1', term: 'LINQ', match: 'Declarative Query Operators' },
        { id: '2', term: 'Record', match: 'Value-Based Reference Type' },
        { id: '3', term: 'Interface', match: 'Behavioral Type Contract' },
        { id: '4', term: 'async/await', match: 'Non-Blocking Task Flow' },
        { id: '5', term: 'Generics', match: 'Type-Safe Reusable Code' },
        { id: '6', term: 'Delegate', match: 'Type-Safe Function Pointer' },
        { id: '7', term: 'Nullable', match: 'Explicit Null Safety' },
        { id: '8', term: 'IEnumerable', match: 'Deferred Sequence Iteration' },
        { id: '9', term: 'Namespace', match: 'Logical Scope Grouping' },
        { id: '10', term: 'Sealed', match: 'Prevents Class Inheritance' }
    ],
    php: [
        { id: '1', term: 'PDO', match: 'Database Abstraction Layer' },
        { id: '2', term: 'Composer', match: 'PHP Dependency Manager' },
        { id: '3', term: 'Trait', match: 'Horizontal Code Reuse' },
        { id: '4', term: 'Namespace', match: 'Avoids Symbol Collisions' },
        { id: '5', term: 'Autoload', match: 'PSR-4 Class Resolution' },
        { id: '6', term: 'Session', match: 'Server User State' },
        { id: '7', term: 'Match', match: 'Strict Expression Branching' },
        { id: '8', term: 'Nullsafe', match: 'Short-Circuit ?-> Access' },
        { id: '9', term: 'Prepared Stmt', match: 'Prevents SQL Injection' },
        { id: '10', term: 'Interface', match: 'Method Signature Contract' }
    ],
    laravel: [
        { id: '1', term: 'Eloquent', match: 'ActiveRecord ORM' },
        { id: '2', term: 'Artisan', match: 'CLI Management Tool' },
        { id: '3', term: 'Blade', match: 'Templating Engine' },
        { id: '4', term: 'Middleware', match: 'HTTP Request Pipeline' },
        { id: '5', term: 'Migration', match: 'Database Version Control' },
        { id: '6', term: 'Facade', match: 'Static Service Proxy' },
        { id: '7', term: 'Provider', match: 'Container Bootstrapper' },
        { id: '8', term: 'Controller', match: 'Handles Route Actions' },
        { id: '9', term: 'Validation', match: 'FormRequest Input Rules' },
        { id: '10', term: 'Queue', match: 'Deferred Background Jobs' }
    ],
    nodejs: [
        { id: '1', term: 'EventEmitter', match: 'Pub/Sub Event Pattern' },
        { id: '2', term: 'Stream', match: 'Chunked Data Pipeline' },
        { id: '3', term: 'Buffer', match: 'Raw Binary Memory' },
        { id: '4', term: 'CommonJS', match: 'require / module.exports' },
        { id: '5', term: 'ESM', match: 'Static import / export' },
        { id: '6', term: 'process.env', match: 'Runtime Env Variables' },
        { id: '7', term: 'libuv', match: 'Async I/O Thread Pool' },
        { id: '8', term: 'Cluster', match: 'Multi-Core Worker Forking' },
        { id: '9', term: 'npm', match: 'Node Package Registry' },
        { id: '10', term: 'Path', match: 'Cross-Platform File Paths' }
    ],
    express: [
        { id: '1', term: 'Middleware', match: 'req, res, next Handler' },
        { id: '2', term: 'Router', match: 'Modular Route Grouping' },
        { id: '3', term: 'req.params', match: 'Dynamic URL Segments' },
        { id: '4', term: 'req.query', match: 'URL Query Parameters' },
        { id: '5', term: 'express.json', match: 'Parses JSON Payloads' },
        { id: '6', term: 'res.status', match: 'Sets HTTP Status Code' },
        { id: '7', term: 'CORS', match: 'Cross-Origin Policy Header' },
        { id: '8', term: 'Helmet', match: 'HTTP Security Headers' },
        { id: '9', term: 'Error Handler', match: '4-Arg (err, req, res, next)' },
        { id: '10', term: 'Static', match: 'Serves Public Assets' }
    ],
    sql: [
        { id: '1', term: 'Primary Key', match: 'Unique Row Identifier' },
        { id: '2', term: 'Foreign Key', match: 'Referential Table Link' },
        { id: '3', term: 'INNER JOIN', match: 'Matching Rows Only' },
        { id: '4', term: 'INDEX', match: 'B-Tree Query Speedup' },
        { id: '5', term: 'HAVING', match: 'Post-Aggregate Filter' },
        { id: '6', term: 'ACID', match: 'Transaction Guarantees' },
        { id: '7', term: 'GROUP BY', match: 'Category Aggregation' },
        { id: '8', term: 'CASCADE', match: 'Propagates Relational Edits' },
        { id: '9', term: 'LEFT JOIN', match: 'Preserves All Left Rows' },
        { id: '10', term: 'DISTINCT', match: 'Deduplicates Result Rows' }
    ],
    mysql: [
        { id: '1', term: 'InnoDB', match: 'Default ACID Storage Engine' },
        { id: '2', term: 'Primary Key', match: 'Unique Row Identifier' },
        { id: '3', term: 'Foreign Key', match: 'Referential Constraint' },
        { id: '4', term: 'EXPLAIN', match: 'Query Execution Plan' },
        { id: '5', term: 'HAVING', match: 'Post-Aggregate Filter' },
        { id: '6', term: 'AUTO_INCREMENT', match: 'Sequential ID Generator' },
        { id: '7', term: 'GROUP BY', match: 'Bucket Row Aggregation' },
        { id: '8', term: 'ROLLBACK', match: 'Reverts Active Transaction' },
        { id: '9', term: 'B-Tree', match: 'Balanced Index Structure' },
        { id: '10', term: 'Prepared', match: 'Parameterized SQL Plan' }
    ],
    mongodb: [
        { id: '1', term: 'Document', match: 'JSON-like BSON Record' },
        { id: '2', term: 'Collection', match: 'Group of Documents' },
        { id: '3', term: 'ObjectId', match: '12-Byte Unique Primary ID' },
        { id: '4', term: '$match', match: 'Aggregation Filter Stage' },
        { id: '5', term: '$group', match: 'Aggregation Grouping Stage' },
        { id: '6', term: '$lookup', match: 'Left Outer Collection Join' },
        { id: '7', term: 'Replica Set', match: 'High-Availability Cluster' },
        { id: '8', term: 'Sharding', match: 'Horizontal Data Partitioning' },
        { id: '9', term: 'BSON', match: 'Binary JSON Encoding' },
        { id: '10', term: 'Index', match: 'Accelerates Field Queries' }
    ],
    flutter: [
        { id: '1', term: 'Widget', match: 'Immutable UI Blueprint' },
        { id: '2', term: 'StatefulWidget', match: 'Mutable Internal State' },
        { id: '3', term: 'BuildContext', match: 'Element Tree Location' },
        { id: '4', term: 'Hot Reload', match: 'Instant VM Code Injection' },
        { id: '5', term: 'Future', match: 'Single Async Value' },
        { id: '6', term: 'Stream', match: 'Asynchronous Data Series' },
        { id: '7', term: 'Scaffold', match: 'Material Layout Structure' },
        { id: '8', term: 'Pubspec', match: 'Dependency & Asset Config' },
        { id: '9', term: 'ListView', match: 'Scrollable Child List' },
        { id: '10', term: 'Keys', match: 'Preserves Widget Identity' }
    ],
    dart: [
        { id: '1', term: 'Null Safety', match: 'Compile-Time Non-Null Check' },
        { id: '2', term: 'Future', match: 'Single Async Computation' },
        { id: '3', term: 'Stream', match: 'Async Sequence of Events' },
        { id: '4', term: 'Isolate', match: 'Memory-Isolated Thread' },
        { id: '5', term: 'Mixin', match: 'Reusable Class Capabilities' },
        { id: '6', term: 'Cascade (..)', match: 'Chained Member Calls' },
        { id: '7', term: 'final', match: 'Single-Assignment Variable' },
        { id: '8', term: 'const', match: 'Compile-Time Constant' },
        { id: '9', term: 'Extension', match: 'Adds Methods to Types' },
        { id: '10', term: 'Sealed Class', match: 'Exhaustive Switch Hierarchy' }
    ],
    html: [
        { id: '1', term: 'Semantic HTML', match: 'Meaningful Markup Tags' },
        { id: '2', term: 'DOCTYPE', match: 'HTML5 Standards Mode' },
        { id: '3', term: '<main>', match: 'Primary Page Content' },
        { id: '4', term: '<nav>', match: 'Navigation Landmark' },
        { id: '5', term: 'alt Text', match: 'Accessible Image Caption' },
        { id: '6', term: 'aria-label', match: 'Screen Reader Label' },
        { id: '7', term: '<article>', match: 'Self-Contained Content' },
        { id: '8', term: 'Viewport Meta', match: 'Mobile Width Scaling' },
        { id: '9', term: '<form>', match: 'Interactive User Input' },
        { id: '10', term: 'data-*', match: 'Custom Element Attributes' }
    ],
    css: [
        { id: '1', term: 'Flexbox', match: '1D Flexible Layout' },
        { id: '2', term: 'CSS Grid', match: '2D Layout Matrix' },
        { id: '3', term: 'Specificity', match: 'Selector Weighting Rule' },
        { id: '4', term: 'Box Model', match: 'Content Padding Border Margin' },
        { id: '5', term: 'rem', match: 'Root Relative Font Unit' },
        { id: '6', term: 'var(--x)', match: 'CSS Custom Property' },
        { id: '7', term: '@media', match: 'Responsive Breakpoint Rule' },
        { id: '8', term: 'z-index', match: 'Stacking Context Order' },
        { id: '9', term: 'sticky', match: 'Scroll-Pinned Positioning' },
        { id: '10', term: 'gap', match: 'Grid & Flex Gutters' }
    ],
    bootstrap: [
        { id: '1', term: '12-Col Grid', match: 'Responsive Row & Col System' },
        { id: '2', term: 'd-flex', match: 'Enables Flexbox Container' },
        { id: '3', term: 'btn-primary', match: 'Primary Action Styling' },
        { id: '4', term: 'card', match: 'Flexible Content Container' },
        { id: '5', term: 'navbar', match: 'Responsive Header Bar' },
        { id: '6', term: 'modal', match: 'Layered Dialog Overlay' },
        { id: '7', term: 'g-3', match: 'Grid Column & Row Gutter' },
        { id: '8', term: 'breakpoint md', match: '768px+ Responsive Prefix' },
        { id: '9', term: 'badge', match: 'Compact Status Label' },
        { id: '10', term: 'form-control', match: 'Styled Text Input Field' }
    ],
    jquery: [
        { id: '1', term: '$(selector)', match: 'DOM Element Query' },
        { id: '2', term: '.on()', match: 'Event Listener Binding' },
        { id: '3', term: '.ajax()', match: 'Async HTTP Request' },
        { id: '4', term: '.addClass()', match: 'Appends CSS Class' },
        { id: '5', term: '.fadeIn()', match: 'Opacity Reveal Animation' },
        { id: '6', term: '.each()', match: 'Iterates Matched Set' },
        { id: '7', term: '.val()', match: 'Gets or Sets Input Value' },
        { id: '8', term: '.closest()', match: 'Nearest Matching Ancestor' },
        { id: '9', term: '.ready()', match: 'DOM Parsed Callback' },
        { id: '10', term: 'Chaining', match: 'Fluent Method Calls' }
    ],
    oop: [
        { id: '1', term: 'Encapsulation', match: 'Bundles Data & Methods' },
        { id: '2', term: 'Polymorphism', match: 'Many Forms / Same Contract' },
        { id: '3', term: 'Inheritance', match: 'Derives Subclass Behavior' },
        { id: '4', term: 'Abstraction', match: 'Hides Complex Details' },
        { id: '5', term: 'Composition', match: 'Has-A Object Assembly' },
        { id: '6', term: 'Interface', match: 'Behavior Contract Only' },
        { id: '7', term: 'Override', match: 'Replaces Virtual Method' },
        { id: '8', term: 'Constructor', match: 'Initializes New Instance' },
        { id: '9', term: 'SOLID (S)', match: 'Single Responsibility' },
        { id: '10', term: 'Dependency Inj.', match: 'Inverts Control Coupling' }
    ],
    dsa: [
        { id: '1', term: 'Binary Search', match: 'O(log n) Sorted Lookup' },
        { id: '2', term: 'Hash Table', match: 'O(1) Average Key Lookup' },
        { id: '3', term: 'Stack', match: 'LIFO Push & Pop Order' },
        { id: '4', term: 'Queue', match: 'FIFO Enqueue & Dequeue' },
        { id: '5', term: 'BFS', match: 'Level-Order Graph Traversal' },
        { id: '6', term: 'DFS', match: 'Deep Branch Exploration' },
        { id: '7', term: 'Merge Sort', match: 'O(n log n) Divide & Conquer' },
        { id: '8', term: 'Min-Heap', match: 'O(1) Minimum Access' },
        { id: '9', term: 'Sliding Window', match: 'Contiguous Subarray Scan' },
        { id: '10', term: 'Memoization', match: 'Caches Overlapping Subproblems' }
    ],
    'programming-logic': [
        { id: '1', term: 'Short-Circuit', match: 'Skips Right Operand Early' },
        { id: '2', term: 'Recursion', match: 'Function Calling Itself' },
        { id: '3', term: 'Base Case', match: 'Stops Recursive Calls' },
        { id: '4', term: 'Modulo (%)', match: 'Division Remainder Operator' },
        { id: '5', term: 'XOR (^)', match: 'True When Inputs Differ' },
        { id: '6', term: 'Invariant', match: 'Condition Held Every Step' },
        { id: '7', term: 'Off-By-One', match: 'Loop Boundary Error' },
        { id: '8', term: 'Idempotent', match: 'Safe Repeated Execution' },
        { id: '9', term: 'De Morgan', match: '!(A && B) === !A || !B' },
        { id: '10', term: 'Truth Table', match: 'All Boolean Input Combos' }
    ],
    'html-css': [
        { id: '1', term: 'Semantic HTML', match: 'Meaningful Markup Tags' },
        { id: '2', term: 'Flexbox', match: '1D Flexible Layout' },
        { id: '3', term: 'CSS Grid', match: '2D Layout Matrix' },
        { id: '4', term: 'Specificity', match: 'Selector Weighting Rule' },
        { id: '5', term: 'Box Model', match: 'Content Padding Border Margin' },
        { id: '6', term: 'rem', match: 'Root Relative Font Unit' },
        { id: '7', term: 'Viewport', match: 'Visible Screen Frame' },
        { id: '8', term: 'DOCTYPE', match: 'HTML5 Mode Declaration' },
        { id: '9', term: '@media', match: 'Responsive Breakpoints' },
        { id: '10', term: 'alt Attribute', match: 'Accessible Image Text' }
    ],
    'web-fundamentals': [
        { id: '1', term: 'DNS', match: 'Resolves Domain to IP' },
        { id: '2', term: 'HTTPS / TLS', match: 'Encrypted Transport Layer' },
        { id: '3', term: 'HTTP 200', match: 'Successful Request Status' },
        { id: '4', term: 'HTTP 404', match: 'Resource Not Found' },
        { id: '5', term: 'CORS', match: 'Cross-Origin Access Control' },
        { id: '6', term: 'HttpOnly Cookie', match: 'Blocks JS Document Access' },
        { id: '7', term: 'Cache-Control', match: 'Browser Caching Directives' },
        { id: '8', term: 'REST API', match: 'Stateless HTTP Resources' },
        { id: '9', term: 'WebSocket', match: 'Full-Duplex Persistent Link' },
        { id: '10', term: 'DOM Tree', match: 'Parsed HTML Object Model' }
    ]
};

const DEFAULT_PROGRAMMING_PAIRS = [
    { id: '1', term: 'Closure', match: 'Function + Lexical Scope' },
    { id: '2', term: 'Polymorphism', match: 'Many Forms / Same Method' },
    { id: '3', term: 'Promise', match: 'Eventual Async Result' },
    { id: '4', term: 'Primary Key', match: 'Unique Row Identifier' },
    { id: '5', term: 'Virtual DOM', match: 'In-Memory React Tree' },
    { id: '6', term: 'Recursion', match: 'Function Calling Itself' },
    { id: '7', term: 'Hoisting', match: 'Moved to Top of Scope' },
    { id: '8', term: 'Idempotent', match: 'Same Output on Repeats' },
    { id: '9', term: 'Middleware', match: 'Request Pipeline Hook' },
    { id: '10', term: 'Binary Search', match: 'O(log n) Sorted Lookup' }
];

export const CodingMemoryMatchEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const shouldReduceMotion = useReducedMotion();
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [mismatchPair, setMismatchPair] = useState([]);
    const [moves, setMoves] = useState(0);
    const [seconds, setSeconds] = useState(0);
    const [score, setScore] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const pairLimit = useMemo(() => {
        const diff = String(difficulty || 'All Levels').toLowerCase();
        if (diff === 'beginner') return 6;
        if (diff === 'advanced') return 10;
        return 8;
    }, [difficulty]);

    const activePairs = useMemo(() => {
        const pool = (technology && TECH_MEMORY_PAIRS[technology.toLowerCase()]) || DEFAULT_PROGRAMMING_PAIRS;
        return pool.slice(0, Math.min(pairLimit, pool.length));
    }, [technology, pairLimit]);

    const initGame = useCallback(() => {
        const deck = [];
        activePairs.forEach(p => {
            deck.push({ cardId: `${p.id}_term`, pairId: p.id, text: p.term, isTerm: true });
            deck.push({ cardId: `${p.id}_match`, pairId: p.id, text: p.match, isTerm: false });
        });
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        setCards(deck);
        setFlipped([]);
        setMatched([]);
        setMismatchPair([]);
        setMoves(0);
        setSeconds(0);
        setScore(0);
        setIsComplete(false);
    }, [activePairs]);

    useEffect(() => {
        initGame();
    }, [initGame]);

    useEffect(() => {
        if (isPaused || isComplete) return;
        const interval = setInterval(() => {
            setSeconds(s => s + 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [isPaused, isComplete]);

    const handleCardClick = (idx) => {
        if (isPaused || isComplete || flipped.length === 2 || mismatchPair.length > 0) return;
        if (flipped.includes(idx) || matched.includes(cards[idx].pairId)) return;

        gameAudio.playMove();
        const newFlipped = [...flipped, idx];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            const nextMoves = moves + 1;
            setMoves(nextMoves);
            const [firstIdx, secondIdx] = newFlipped;
            const c1 = cards[firstIdx];
            const c2 = cards[secondIdx];

            if (c1.pairId === c2.pairId) {
                const newMatched = [...matched, c1.pairId];
                setMatched(newMatched);
                setFlipped([]);

                const runningScore = Math.max(0, newMatched.length * 150 - nextMoves * 5);
                setScore(runningScore);
                gameAudio.playSuccess();
                if (onScoreUpdate) onScoreUpdate(runningScore);

                if (newMatched.length === activePairs.length) {
                    setIsComplete(true);
                    const finalScore = Math.max(100, activePairs.length * 200 - nextMoves * 10 - seconds * 2);
                    setScore(finalScore);
                    gameAudio.playGameOver();
                    if (onScoreUpdate) onScoreUpdate(finalScore);
                    if (onGameOver) {
                        const acc = Math.min(100, Math.round((activePairs.length / (nextMoves || 1)) * 100));
                        onGameOver({
                            score: finalScore,
                            accuracy: acc,
                            metadata: { moves: nextMoves, durationSeconds: seconds, technology }
                        });
                    }
                }
            } else {
                setMismatchPair(newFlipped);
                gameAudio.playError();
                setTimeout(() => {
                    setFlipped([]);
                    setMismatchPair([]);
                }, 850);
            }
        }
    };

    const techKey = technology && technology !== 'all' ? technology.toLowerCase() : 'general';
    const techDisplay = technology && technology !== 'all' ? technology.toUpperCase() : 'Programming';
    const accuracyPct = moves > 0 ? Math.min(100, Math.round((matched.length / moves) * 100)) : 100;
    const gridColsClass = activePairs.length === 10 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4';

    return (
        <GameLayout
            motionKey={`${techKey}_${difficulty}`}
            sidebarExtras={sidebarExtras}
            ariaLabel="Memory match card board"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={matched.length}
                    totalChallenges={activePairs.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={difficulty || 'All Levels'}
                    points={activePairs.length * 200}
                    title="Programming Concepts Memory Match"
                    description="Flip cards two at a time to pair programming concepts with their definitions."
                    progressLabel="Pairs Matched"
                    progressPercent={activePairs.length > 0 ? Math.round((matched.length / activePairs.length) * 100) : 0}
                    score={score}
                    metrics={[
                        { label: 'Moves', value: moves },
                        { label: 'Elapsed', value: `${seconds}s` },
                        { label: 'Efficiency', value: `${accuracyPct}%` }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName="memory_grid.deck"
                techLabel={techDisplay}
                modeLabel={`${activePairs.length} pairs`}
                headerIcon={Grid2x2}
                footerSlot={
                    <GameActionButtons
                        helperText={`${matched.length} of ${activePairs.length} pairs matched · ${moves} attempts`}
                        onReset={initGame}
                        resetLabel="Reset Board"
                        resetDisabled={isPaused}
                    />
                }
            >
                <div className="p-4 sm:p-5">
                    <div className={`grid ${gridColsClass} gap-2.5 sm:gap-3`}>
                        {cards.map((card, idx) => {
                            const isMatchedCard = matched.includes(card.pairId);
                            const isMismatch = mismatchPair.includes(idx);
                            const isFlipped = flipped.includes(idx) || isMatchedCard;

                            return (
                                <motion.button
                                    key={card.cardId}
                                    type="button"
                                    onClick={() => handleCardClick(idx)}
                                    disabled={isPaused || isComplete || isMatchedCard}
                                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                                    animate={
                                        shouldReduceMotion
                                            ? undefined
                                            : { rotateY: isFlipped ? 0 : 180 }
                                    }
                                    transition={{ duration: 0.22 }}
                                    aria-label={isFlipped ? `${card.isTerm ? 'Concept' : 'Definition'}: ${card.text}` : 'Hidden memory card'}
                                    className={`min-h-[96px] sm:min-h-[108px] rounded-xl border p-2.5 flex items-center justify-center text-center cursor-pointer select-none transition-colors ${
                                        isMatchedCard
                                            ? 'bg-[#15503E] border-[#99D3BA] text-white'
                                            : isMismatch
                                            ? 'bg-[#65322C] border-[#FFB4AB] text-[#FFDAD6]'
                                            : isFlipped
                                            ? 'bg-[#15221D] border-[#99D3BA] text-[#E1E3E0]'
                                            : 'bg-[#15221D] border-[#263C34] hover:border-[#99D3BA]/70 text-[#7EB7A0]'
                                    }`}
                                >
                                    <div style={shouldReduceMotion ? undefined : { transform: isFlipped ? 'none' : 'rotateY(180deg)' }}>
                                        {isFlipped ? (
                                            <div className="flex flex-col items-center gap-1.5">
                                                <span
                                                    className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                                                        card.isTerm
                                                            ? 'bg-[#0C4A38] text-[#99D3BA]'
                                                            : 'bg-[#2C2412] text-[#F4C983]'
                                                    }`}
                                                >
                                                    {card.isTerm ? 'Concept' : 'Definition'}
                                                </span>
                                                <span className="font-mono text-xs font-bold leading-tight text-[#E1E3E0]">
                                                    {card.text}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-1 opacity-60">
                                                <Code2 size={20} className="text-[#99D3BA]" aria-hidden="true" />
                                                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7EB7A0]">
                                                    Pair
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {isComplete && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`All Concepts Matched! (+${score} pts)`}
                            message={`Completed in ${moves} attempts and ${seconds} seconds with ${accuracyPct}% efficiency.`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default CodingMemoryMatchEngine;
