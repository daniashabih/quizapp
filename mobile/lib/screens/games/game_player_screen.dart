import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../models/game_model.dart';
import '../../providers/game_provider.dart';
import '../../services/analytics_service.dart';
import 'engines/flutter_2048.dart';
import 'engines/flutter_brick_breaker.dart';
import 'engines/flutter_code_puzzle.dart';
import 'engines/flutter_complete_the_code.dart';
import 'engines/flutter_find_the_bug.dart';
import 'engines/flutter_flappy_bug.dart';
import 'engines/flutter_memory_match.dart';
import 'engines/flutter_missing_code.dart';
import 'engines/flutter_output_predictor.dart';
import 'engines/flutter_snake.dart';
import 'engines/flutter_speed_typing.dart';
import 'engines/flutter_sql_challenge.dart';
import 'engines/flutter_tic_tac_toe.dart';
import 'engines/flutter_word_rain.dart';
import 'widgets/unified_game_widgets.dart';

class GamePlayerScreen extends ConsumerStatefulWidget {
  final String slug;
  final String? initialTechnology;
  final String? initialDifficulty;

  const GamePlayerScreen({
    super.key,
    required this.slug,
    this.initialTechnology,
    this.initialDifficulty,
  });

  @override
  ConsumerState<GamePlayerScreen> createState() => _GamePlayerScreenState();
}

class _GamePlayerScreenState extends ConsumerState<GamePlayerScreen> {
  int _currentScore = 0;
  int _personalBest = 0;
  bool _syncedFromDetail = false;
  bool _isPaused = false;
  bool _isFavorite = false;
  bool _isMuted = false;
  bool _isFullscreen = false;
  Key _engineKey = UniqueKey();

  late String _selectedTechnology;
  late String _selectedDifficulty;

  @override
  void initState() {
    super.initState();
    _selectedTechnology =
        (widget.initialTechnology != null && widget.initialTechnology!.isNotEmpty)
            ? widget.initialTechnology!
            : 'all';
    _selectedDifficulty =
        (widget.initialDifficulty != null && widget.initialDifficulty!.isNotEmpty)
            ? widget.initialDifficulty!
            : 'All Levels';

    AnalyticsService.trackGameStart(
      slug: widget.slug,
      name: widget.slug,
      technology: _selectedTechnology,
    );
  }

  @override
  void dispose() {
    if (_isFullscreen) {
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    }
    super.dispose();
  }

  void _syncGameDetail(GameModel? game) {
    if (_syncedFromDetail || game == null) return;
    _syncedFromDetail = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      setState(() {
        _personalBest = game.userHighScore;
        _isFavorite = game.isFavorite;
        if (_selectedTechnology == 'all' &&
            game.supportedTechnologies.length == 1 &&
            (widget.initialTechnology == null || widget.initialTechnology!.isEmpty)) {
          _selectedTechnology = game.supportedTechnologies.first;
        }
      });
    });
  }

  void _restartGame({bool clearSavedProgress = true}) {
    if (clearSavedProgress &&
        (widget.slug == 'code-puzzle' || widget.slug == 'code-scramble')) {
      ref.read(gameRepositoryProvider).clearProgress(widget.slug);
    }
    setState(() {
      _currentScore = 0;
      _isPaused = false;
      _engineKey = UniqueKey();
    });
  }

  void _toggleFullscreen() {
    final next = !_isFullscreen;
    setState(() => _isFullscreen = next);
    SystemChrome.setEnabledSystemUIMode(
      next ? SystemUiMode.immersiveSticky : SystemUiMode.edgeToEdge,
    );
  }

  Future<void> _toggleFavorite() async {
    final previous = _isFavorite;
    setState(() => _isFavorite = !previous);
    try {
      final result = await ref.read(gameRepositoryProvider).toggleFavorite(widget.slug);
      if (mounted) {
        setState(() => _isFavorite = result);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _isFavorite = previous);
      }
    }
  }

  void _toggleSound() {
    setState(() => _isMuted = !_isMuted);
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(_isMuted ? 'Sound muted' : 'Sound enabled'),
          duration: const Duration(milliseconds: 1100),
          behavior: SnackBarBehavior.floating,
        ),
      );
  }

  Future<void> _handleGameOver(int finalScore, Map<String, dynamic> metadata) async {
    if (!mounted) return;
    setState(() {
      _currentScore = finalScore;
      if (finalScore > _personalBest) {
        _personalBest = finalScore;
      }
    });

    final accuracy = (metadata['accuracy'] as num?)?.toDouble() ?? 100.0;
    final wpm = (metadata['wpm'] as num?)?.toDouble() ?? 0.0;
    final duration = (metadata['durationSeconds'] as num?)?.toInt() ?? 0;

    final result = await ref.read(gameRepositoryProvider).submitScore(
          widget.slug,
          finalScore,
          wpm: wpm,
          accuracy: accuracy,
          durationSeconds: duration,
          difficulty: _selectedDifficulty,
          technology: _selectedTechnology == 'all' ? null : _selectedTechnology,
          metadata: metadata,
        );

    if (!mounted) return;
    if (result.highScore > _personalBest) {
      setState(() => _personalBest = result.highScore);
    }

    _showGameOverDialog(finalScore, result, metadata);
  }

  void _showGameOverDialog(
    int finalScore,
    GameScoreSubmitResult result,
    Map<String, dynamic> metadata,
  ) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        backgroundColor: UnifiedGameColors.cardBg(isDark),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: UnifiedGameColors.outline(isDark)),
        ),
        title: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: result.isNewHighScore
                    ? UnifiedGameColors.goldAccent.withValues(alpha: 0.22)
                    : UnifiedGameColors.techBadgeBg(isDark),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(
                result.isNewHighScore
                    ? Icons.emoji_events_rounded
                    : Icons.check_circle_rounded,
                color: result.isNewHighScore
                    ? const Color(0xFFB7791F)
                    : (isDark
                        ? UnifiedGameColors.mintAccent
                        : UnifiedGameColors.headerDeep),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    result.isNewHighScore ? 'New High Score!' : 'Session Complete',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w700,
                      color: UnifiedGameColors.primaryText(isDark),
                    ),
                  ),
                  Text(
                    result.message,
                    style: TextStyle(
                      fontSize: 11.5,
                      color: UnifiedGameColors.secondaryText(isDark),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
              decoration: BoxDecoration(
                color: UnifiedGameColors.headerDeep,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  Column(
                    children: [
                      const Text(
                        'FINAL SCORE',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: UnifiedGameColors.headerText,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '$finalScore',
                        style: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w800,
                          fontFamily: 'monospace',
                          color: UnifiedGameColors.mintAccent,
                        ),
                      ),
                    ],
                  ),
                  Container(width: 1, height: 34, color: UnifiedGameColors.headerHover),
                  Column(
                    children: [
                      const Text(
                        'PERSONAL BEST',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: UnifiedGameColors.headerText,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${result.highScore > _personalBest ? result.highScore : _personalBest}',
                        style: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w800,
                          fontFamily: 'monospace',
                          color: UnifiedGameColors.goldAccent,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            if (metadata.isNotEmpty) ...[
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  if (metadata['accuracy'] != null)
                    _statPill(isDark, 'Accuracy', '${metadata['accuracy']}%'),
                  if (metadata['wpm'] != null && (metadata['wpm'] as num) > 0)
                    _statPill(isDark, 'Speed', '${metadata['wpm']} WPM'),
                  if (metadata['solved'] != null)
                    _statPill(isDark, 'Solved', '${metadata['solved']}'),
                ],
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.of(ctx).pop();
              context.push('/leaderboard');
            },
            child: const Text('Leaderboard'),
          ),
          OutlinedButton(
            onPressed: () {
              Navigator.of(ctx).pop();
              context.go('/games');
            },
            child: const Text('All Games'),
          ),
          ElevatedButton.icon(
            onPressed: () {
              Navigator.of(ctx).pop();
              _restartGame();
            },
            icon: const Icon(Icons.replay_rounded, size: 17),
            label: const Text('Play Again'),
            style: ElevatedButton.styleFrom(
              backgroundColor: UnifiedGameColors.primaryBtnBg(isDark),
              foregroundColor: UnifiedGameColors.primaryBtnFg(isDark),
            ),
          ),
        ],
      ),
    );
  }

  Widget _statPill(bool isDark, String label, String value) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: UnifiedGameColors.mutedSurface(isDark),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: UnifiedGameColors.outline(isDark)),
      ),
      child: Text(
        '$label: $value',
        style: TextStyle(
          fontSize: 11.5,
          fontWeight: FontWeight.w600,
          color: UnifiedGameColors.primaryText(isDark),
        ),
      ),
    );
  }

  void _showInstructionsSheet(GameModel? game) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final title = game?.title ?? _fallbackTitle(widget.slug);
    final instructions = (game?.instructions ?? '').trim().isNotEmpty
        ? game!.instructions
        : 'Read each challenge prompt carefully in the left panel, test your solution in the workspace, and click Check Answer to earn points and streak bonuses.';
    final description = (game?.description ?? '').trim().isNotEmpty
        ? game!.description
        : 'Interactive developer training challenge with instant validation.';

    showModalBottomSheet<void>(
      context: context,
      backgroundColor: UnifiedGameColors.cardBg(isDark),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: UnifiedGameColors.outline(isDark),
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  decoration: BoxDecoration(
                    color: UnifiedGameColors.headerBg,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(
                    resolveGameIcon(widget.slug),
                    color: Colors.white,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'How to Play $title',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: UnifiedGameColors.primaryText(isDark),
                        ),
                      ),
                      Text(
                        'Difficulty: $_selectedDifficulty',
                        style: TextStyle(
                          fontSize: 11.5,
                          color: UnifiedGameColors.secondaryText(isDark),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            Text(
              description,
              style: TextStyle(
                fontSize: 13,
                height: 1.45,
                color: UnifiedGameColors.secondaryText(isDark),
              ),
            ),
            const SizedBox(height: 12),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: UnifiedGameColors.mutedSurface(isDark),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: UnifiedGameColors.outline(isDark)),
              ),
              child: Text(
                instructions,
                style: TextStyle(
                  fontSize: 13,
                  height: 1.5,
                  color: UnifiedGameColors.primaryText(isDark),
                ),
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.of(ctx).pop(),
                style: ElevatedButton.styleFrom(
                  backgroundColor: UnifiedGameColors.primaryBtnBg(isDark),
                  foregroundColor: UnifiedGameColors.primaryBtnFg(isDark),
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                child: const Text('Got it, Back to Game'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _updateScore(int score) {
    if (!mounted) return;
    setState(() {
      _currentScore = score;
      if (score > _personalBest) {
        _personalBest = score;
      }
    });
  }

  Widget _buildEngine(GameModel? game) {
    switch (widget.slug) {
      case 'code-puzzle':
      case 'code-scramble':
        return FlutterCodePuzzle(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
          gameSlug: widget.slug,
        );
      case 'find-the-bug':
        return FlutterFindTheBug(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case 'sql-challenge':
        return FlutterSqlChallenge(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case 'output-predictor':
      case 'logic-builder':
      case 'csharp-oop-challenge':
      case 'csharp-collections-challenge':
      case 'csharp-linq-challenge':
      case 'csharp-exception-handling':
      case 'csharp-quiz-challenge':
        return FlutterOutputPredictor(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
          gameSlug: widget.slug,
        );
      case 'missing-code':
        return FlutterMissingCode(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case 'complete-the-code':
        return FlutterCompleteTheCode(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case 'memory-match':
        return FlutterMemoryMatch(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case 'speed-typing':
      case 'code-typing':
      case 'sixty-second-challenge':
      case 'error-free-typing':
      case 'syntax-typing':
        return FlutterSpeedTyping(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
          gameSlug: widget.slug,
        );
      case 'word-rain':
        return FlutterWordRain(
          key: _engineKey,
          onGameOver: _handleGameOver,
          onScoreUpdate: _updateScore,
          isPaused: _isPaused,
          technology: _selectedTechnology,
          difficulty: _selectedDifficulty,
        );
      case '2048':
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Arcade',
          child: Flutter2048(
            key: _engineKey,
            onGameOver: _handleGameOver,
            onScoreUpdate: _updateScore,
            isPaused: _isPaused,
          ),
        );
      case 'snake':
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Arcade',
          child: FlutterSnake(
            key: _engineKey,
            onGameOver: _handleGameOver,
            onScoreUpdate: _updateScore,
            isPaused: _isPaused,
          ),
        );
      case 'tic-tac-toe':
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Strategy',
          child: FlutterTicTacToe(
            key: _engineKey,
            onGameOver: _handleGameOver,
            onScoreUpdate: _updateScore,
            isPaused: _isPaused,
          ),
        );
      case 'flappy-bug':
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Arcade',
          child: FlutterFlappyBug(
            key: _engineKey,
            onGameOver: _handleGameOver,
            onScoreUpdate: _updateScore,
            isPaused: _isPaused,
          ),
        );
      case 'brick-breaker':
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Arcade',
          child: FlutterBrickBreaker(
            key: _engineKey,
            onGameOver: _handleGameOver,
            onScoreUpdate: _updateScore,
            isPaused: _isPaused,
          ),
        );
      default:
        return _wrapStandaloneEngine(
          game: game,
          modeLabel: 'Interactive',
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  resolveGameIcon(widget.slug),
                  size: 42,
                  color: UnifiedGameColors.mintAccent,
                ),
                const SizedBox(height: 12),
                Text(
                  game?.title ?? _fallbackTitle(widget.slug),
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: UnifiedGameColors.ideText,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  game?.description ?? 'Return to the Games Hub to pick another challenge.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 13, color: UnifiedGameColors.ideMuted),
                ),
                const SizedBox(height: 16),
                ElevatedButton.icon(
                  onPressed: () => context.go('/games'),
                  icon: const Icon(Icons.arrow_back_rounded, size: 17),
                  label: const Text('Back to All Games'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: UnifiedGameColors.mintAccent,
                    foregroundColor: UnifiedGameColors.mintDarkText,
                  ),
                ),
              ],
            ),
          ),
        );
    }
  }

  Widget _wrapStandaloneEngine({
    required GameModel? game,
    required String modeLabel,
    required Widget child,
  }) {
    final title = game?.title ?? _fallbackTitle(widget.slug);
    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: 1,
        totalChallenges: 1,
        technologyLabel: _selectedTechnology == 'all'
            ? 'GENERAL'
            : _selectedTechnology.toUpperCase(),
        difficultyLabel: _selectedDifficulty,
        title: title,
        description: game?.description ?? 'Interactive coding & logic challenge.',
        progressValue: 1.0,
        scoreLabel: 'SCORE: $_currentScore pts',
        hint: game?.instructions,
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: extensionForTech(_selectedTechnology, 'arena.app'),
        techLabel: title.toUpperCase(),
        modeLabel: modeLabel,
        child: SizedBox(
          height: 460,
          child: child,
        ),
      ),
      practiceGuide: UnifiedPracticeGuideSection(
        slug: widget.slug,
        title: title,
      ),
    );
  }

  String _fallbackTitle(String slug) {
    return slug
        .split('-')
        .where((w) => w.isNotEmpty)
        .map((w) => w[0].toUpperCase() + w.substring(1))
        .join(' ');
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final gameAsync = ref.watch(gameDetailProvider(widget.slug));
    final techAsync = ref.watch(gameTechnologiesProvider);

    final game = gameAsync.valueOrNull;
    _syncGameDetail(game);

    final allTechs = techAsync.valueOrNull ?? const <TechnologyModel>[];
    final supportedSlugs = game?.supportedTechnologies ?? const <String>[];
    final filteredTechs = allTechs.where((t) {
      if (t.slug == _selectedTechnology) return true;
      if (t.supportedGames.contains(widget.slug)) return true;
      if (supportedSlugs.contains(t.slug)) return true;
      return false;
    }).toList();
    final toolbarTechs = filteredTechs.isNotEmpty ? filteredTechs : allTechs;

    final title = game?.title ?? _fallbackTitle(widget.slug);
    final description = game?.description ??
        'Interactive coding challenge with instant validation and live scoring.';
    final badge = (game?.badge ?? '').isNotEmpty
        ? game!.badge
        : (game?.isFeatured == true ? 'Featured' : null);

    return Scaffold(
      backgroundColor: UnifiedGameColors.pageBg(isDark),
      body: Column(
        children: [
          UnifiedGameHeader(
            slug: widget.slug,
            title: title,
            description: description,
            badge: badge,
            score: _currentScore,
            bestScore: _personalBest,
            isPaused: _isPaused,
            isMuted: _isMuted,
            isFavorite: _isFavorite,
            isFullscreen: _isFullscreen,
            onBack: () {
              if (context.canPop()) {
                context.pop();
              } else {
                context.go('/games');
              }
            },
            onTogglePause: () => setState(() => _isPaused = !_isPaused),
            onRestart: () => _restartGame(),
            onShowInstructions: () => _showInstructionsSheet(game),
            onToggleSound: _toggleSound,
            onToggleFavorite: _toggleFavorite,
            onToggleFullscreen: _toggleFullscreen,
          ),
          if (!_isFullscreen)
            UnifiedGameFilterBar(
              technologies: toolbarTechs,
              selectedTechnology: _selectedTechnology,
              selectedDifficulty: _selectedDifficulty,
              onTechnologyChanged: (tech) {
                setState(() => _selectedTechnology = tech);
                _restartGame();
              },
              onDifficultyChanged: (diff) {
                setState(() => _selectedDifficulty = diff);
                _restartGame();
              },
            ),
          if (_isPaused)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: const BoxDecoration(
                color: UnifiedGameColors.headerHover,
                border: Border(bottom: BorderSide(color: UnifiedGameColors.mintAccent)),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.pause_circle_filled_rounded,
                    color: UnifiedGameColors.mintAccent,
                    size: 20,
                  ),
                  const SizedBox(width: 8),
                  const Expanded(
                    child: Text(
                      'Game Paused — timers and input are held.',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: Colors.white,
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => _restartGame(),
                    style: TextButton.styleFrom(
                      foregroundColor: UnifiedGameColors.headerText,
                    ),
                    child: const Text('Restart'),
                  ),
                  const SizedBox(width: 4),
                  ElevatedButton(
                    onPressed: () => setState(() => _isPaused = false),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: UnifiedGameColors.mintAccent,
                      foregroundColor: UnifiedGameColors.mintDarkText,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      minimumSize: Size.zero,
                    ),
                    child: const Text(
                      'Resume',
                      style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12),
                    ),
                  ),
                ],
              ),
            ),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(14, 14, 14, 28),
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1280),
                  child: _buildEngine(game),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
