const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function readRel(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

const WEB_UI_COMPONENTS = [
  'GameHeader',
  'GameToolbar',
  'GameLayout',
  'ChallengeInfoPanel',
  'GameWorkspace',
  'DifficultySelector',
  'TechnologySelector',
  'ScoreDisplay',
  'ProgressIndicator',
  'PracticeGuide',
  'GameActionButtons',
  'GameFeedback',
  'RelatedTracks',
  'LeaderboardLink',
];

const ACTIVE_WEB_ENGINES = [
  'MissingCodeEngine.jsx',
  'CompleteTheCodeEngine.jsx',
  'CodePuzzleEngine.jsx',
  'CodeScrambleEngine.jsx',
  'FindTheBugEngine.jsx',
  'OutputPredictorEngine.jsx',
  'LogicBuilderEngine.jsx',
  'SqlChallengeEngine.jsx',
  'CodingMemoryMatchEngine.jsx',
  'SpeedTypingEngine.jsx',
  'CodeTypingEngine.jsx',
  'SixtySecondChallengeEngine.jsx',
  'ErrorFreeTypingEngine.jsx',
  'SyntaxTypingEngine.jsx',
  'WordRainEngine.jsx',
];

const ACTIVE_MOBILE_ENGINES = [
  'flutter_missing_code.dart',
  'flutter_complete_the_code.dart',
  'flutter_code_puzzle.dart',
  'flutter_find_the_bug.dart',
  'flutter_output_predictor.dart',
  'flutter_sql_challenge.dart',
  'flutter_memory_match.dart',
  'flutter_speed_typing.dart',
  'flutter_word_rain.dart',
];

test('1. Web shared UI system exposes all 14 unified components', () => {
  const indexSrc = readRel('src/pages/games/components/ui/index.js');
  for (const name of WEB_UI_COMPONENTS) {
    const filePath = path.join(ROOT, 'src/pages/games/components/ui', `${name}.jsx`);
    assert.ok(fs.existsSync(filePath), `Missing Web UI component: ${name}.jsx`);
    assert.ok(indexSrc.includes(name), `index.js must export ${name}`);
  }
});

test('2. Web GamePlayer uses unified GameHeader and GameToolbar for all games and preserves SEO', () => {
  const playerSrc = readRel('src/pages/games/GamePlayer.jsx');
  assert.ok(!playerSrc.includes('isMissingCodePage'), 'Legacy isMissingCodePage split must be removed');
  assert.ok(playerSrc.includes('<GameHeader'), 'GamePlayer must render unified GameHeader');
  assert.ok(playerSrc.includes('<GameToolbar'), 'GamePlayer must render unified GameToolbar');
  assert.ok(playerSrc.includes('usePageSeo'), 'GamePlayer must preserve usePageSeo');
  assert.ok(playerSrc.includes('trackGameStart'), 'GamePlayer must preserve analytics trackGameStart');
  assert.ok(playerSrc.includes('<main'), 'GamePlayer must preserve semantic <main> landmark');
});

test('3. All 15 active Web game engines compose the shared unified UI components', () => {
  for (const engineFile of ACTIVE_WEB_ENGINES) {
    const src = readRel(`src/pages/games/engines/${engineFile}`);
    assert.ok(
      src.includes("../components/ui"),
      `${engineFile} must import shared components from ../components/ui`
    );
    assert.ok(
      src.includes('GameLayout'),
      `${engineFile} must use unified GameLayout`
    );
  }
});

test('4. Mobile GamePlayerScreen uses UnifiedGameHeader, UnifiedGameFilterBar, and routes sql-challenge to FlutterSqlChallenge', () => {
  const widgetsSrc = readRel('mobile/lib/screens/games/widgets/unified_game_widgets.dart');
  assert.ok(widgetsSrc.includes('class UnifiedGameHeader'), 'UnifiedGameHeader missing');
  assert.ok(widgetsSrc.includes('class UnifiedGameFilterBar'), 'UnifiedGameFilterBar missing');
  assert.ok(widgetsSrc.includes('class UnifiedResponsiveGameLayout'), 'UnifiedResponsiveGameLayout missing');
  assert.ok(widgetsSrc.includes('class UnifiedDarkCodeWindow'), 'UnifiedDarkCodeWindow missing');

  const mobilePlayerSrc = readRel('mobile/lib/screens/games/game_player_screen.dart');
  assert.ok(!mobilePlayerSrc.includes('_buildMissingCodeScaffold'), 'Legacy missing-code branch must be removed');
  assert.ok(mobilePlayerSrc.includes('UnifiedGameHeader('), 'Mobile GamePlayerScreen must render UnifiedGameHeader');
  assert.ok(mobilePlayerSrc.includes('UnifiedGameFilterBar('), 'Mobile GamePlayerScreen must render UnifiedGameFilterBar');
  assert.ok(mobilePlayerSrc.includes('FlutterSqlChallenge('), 'Mobile GamePlayerScreen must route sql-challenge to FlutterSqlChallenge');
  assert.ok(mobilePlayerSrc.includes('AnalyticsService.trackGameStart('), 'Mobile GamePlayerScreen must preserve trackGameStart');
});

test('5. All active Mobile game engines integrate unified responsive UI components', () => {
  for (const engineFile of ACTIVE_MOBILE_ENGINES) {
    const src = readRel(`mobile/lib/screens/games/engines/${engineFile}`);
    assert.ok(
      src.includes('unified_game_widgets.dart'),
      `${engineFile} must import unified_game_widgets.dart`
    );
    assert.ok(
      src.includes('UnifiedResponsiveGameLayout('),
      `${engineFile} must render UnifiedResponsiveGameLayout`
    );
    assert.ok(
      src.includes('UnifiedDarkCodeWindow('),
      `${engineFile} must render UnifiedDarkCodeWindow`
    );
  }
});
