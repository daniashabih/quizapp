import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../../providers/game_provider.dart';
import '../../../../repositories/game_repository.dart';
import '../widgets/unified_game_widgets.dart';

class FlutterCodePuzzle extends ConsumerStatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;
  final String gameSlug;

  const FlutterCodePuzzle({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
    this.gameSlug = 'code-puzzle',
  });

  @override
  ConsumerState<FlutterCodePuzzle> createState() => _FlutterCodePuzzleState();
}

class _FlutterCodePuzzleState extends ConsumerState<FlutterCodePuzzle> {
  static const List<Map<String, dynamic>> _scrambleFallbacks = [
    {
      'id': 'cs_js_1',
      'title': 'Async User Fetch Pipeline',
      'language': 'javascript',
      'technology': 'javascript',
      'difficulty': 'Beginner',
      'description': 'Arrange statements to fetch JSON user data safely.',
      'blocks': [
        'const response = await fetch("/api/users");',
        'if (!response.ok) throw new Error("Failed");',
        'const users = await response.json();',
        'return users.filter(u => u.active);',
      ],
      'hints': 'Fetch the response first, validate status, parse JSON, then filter active records.',
      'explanation': 'Network fetch responses must be checked and parsed before filtering results.',
    },
    {
      'id': 'cs_py_1',
      'title': 'Python Dictionary Frequency Count',
      'language': 'python',
      'technology': 'python',
      'difficulty': 'Intermediate',
      'description': 'Order statements to tally word frequencies cleanly.',
      'blocks': [
        'counts = {}',
        'for word in words:',
        '    counts[word] = counts.get(word, 0) + 1',
        'return counts',
      ],
      'hints': 'Initialize counts before iterating over words.',
      'explanation': 'Using dict.get(word, 0) safely increments word frequencies.',
    },
    {
      'id': 'cs_dart_1',
      'title': 'Dart Sorted Score Filter',
      'language': 'dart',
      'technology': 'dart',
      'difficulty': 'Intermediate',
      'description': 'Arrange Dart collection statements to sort passing scores descending.',
      'blocks': [
        'final passing = scores.where((s) => s >= 60).toList();',
        'passing.sort((a, b) => b.compareTo(a));',
        'return passing.take(3).toList();',
      ],
      'hints': 'Filter passing scores into a mutable list before sorting.',
      'explanation': 'List.sort mutates the list in place, so calling .toList() first is required.',
    },
  ];

  bool _isLoading = true;
  bool _isValidating = false;
  List<Map<String, dynamic>> _puzzles = [];
  int _puzzleIdx = 0;
  List<String> _blocks = [];
  bool? _isCorrect;
  bool _isRevealed = false;
  int _attempts = 0;
  int _totalScore = 0;
  int _solvedCount = 0;
  int _streak = 0;
  int _hintsUsed = 0;
  String? _feedbackExplanation;
  final Map<int, bool> _levelResults = {};
  final Random _rng = Random();

  String get _prefsKey => 'hangbug_game_progress_${widget.gameSlug}';

  @override
  void initState() {
    super.initState();
    _loadChallenges();
  }

  Future<void> _loadChallenges() async {
    setState(() => _isLoading = true);

    List<Map<String, dynamic>> list = [];
    try {
      list = await ref.read(gameRepositoryProvider).getChallenges(
            widget.gameSlug,
            technology: widget.technology != 'all' ? widget.technology : null,
            difficulty: widget.difficulty != 'All Levels' ? widget.difficulty : null,
          );
    } catch (_) {}

    if (list.isEmpty) {
      final rawPool = [
        ...GameRepository.fallbackCodePuzzles,
        ..._scrambleFallbacks,
      ];
      list = rawPool.where((p) {
        final lang = (p['technology'] ?? p['language'] ?? '').toString().toLowerCase();
        final diff = (p['difficulty'] ?? 'Beginner').toString().toLowerCase();
        final techOk = widget.technology == 'all' || lang == widget.technology.toLowerCase();
        final diffOk = widget.difficulty == 'All Levels' || diff == widget.difficulty.toLowerCase();
        return techOk && diffOk;
      }).toList();
      if (list.isEmpty) {
        list = List<Map<String, dynamic>>.from(
          widget.gameSlug == 'code-scramble'
              ? _scrambleFallbacks
              : GameRepository.fallbackCodePuzzles,
        );
      }
    }

    int startIdx = 0;
    int savedScore = 0;
    int savedStreak = 0;
    int savedSolved = 0;
    int savedHints = 0;
    List<String>? savedOrder;

    try {
      Map<String, dynamic>? saved =
          await ref.read(gameRepositoryProvider).getProgress(widget.gameSlug);
      if (saved == null) {
        final prefs = await SharedPreferences.getInstance();
        final raw = prefs.getString(_prefsKey);
        if (raw != null && raw.isNotEmpty) {
          saved = jsonDecode(raw) as Map<String, dynamic>;
        }
      }
      if (saved != null &&
          (saved['puzzleIdx'] as num?)?.toInt() != null &&
          (saved['puzzleIdx'] as num).toInt() < list.length) {
        startIdx = (saved['puzzleIdx'] as num).toInt();
        savedScore = (saved['totalScore'] as num?)?.toInt() ?? 0;
        savedStreak = (saved['streak'] as num?)?.toInt() ?? 0;
        savedSolved = (saved['solvedCount'] as num?)?.toInt() ?? 0;
        savedHints = (saved['hintsUsed'] as num?)?.toInt() ?? 0;
        if (saved['levelResults'] is Map) {
          (saved['levelResults'] as Map).forEach((k, v) {
            final ki = int.tryParse(k.toString());
            if (ki != null && v is bool) _levelResults[ki] = v;
          });
        }
        if (saved['currentBlocks'] is List) {
          savedOrder = (saved['currentBlocks'] as List).map((e) => e.toString()).toList();
        }
      }
    } catch (_) {}

    if (!mounted) return;
    setState(() {
      _puzzles = list;
      _puzzleIdx = startIdx;
      _totalScore = savedScore;
      _streak = savedStreak;
      _solvedCount = savedSolved;
      _hintsUsed = savedHints;
      _isLoading = false;
    });

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) widget.onScoreUpdate(_totalScore);
    });
    _initPuzzle(startIdx, customBlocks: savedOrder);
  }

  List<String> _nonIdentityShuffle(List<String> source) {
    final copy = List<String>.from(source);
    if (copy.length < 2) return copy;
    for (int tries = 0; tries < 6; tries++) {
      copy.shuffle(_rng);
      bool identical = true;
      for (int i = 0; i < copy.length; i++) {
        if (copy[i] != source[i]) {
          identical = false;
          break;
        }
      }
      if (!identical) return copy;
    }
    final first = copy.removeAt(0);
    copy.add(first);
    return copy;
  }

  void _initPuzzle(int idx, {List<String>? customBlocks}) {
    if (_puzzles.isEmpty || idx >= _puzzles.length) return;
    final p = _puzzles[idx];
    final rawBlocks =
        (p['blocks'] as List<dynamic>? ?? const []).map((e) => e.toString()).toList();
    setState(() {
      _puzzleIdx = idx;
      _blocks = (customBlocks != null && customBlocks.isNotEmpty)
          ? customBlocks
          : _nonIdentityShuffle(rawBlocks);
      _isCorrect = null;
      _isRevealed = false;
      _attempts = 0;
      _feedbackExplanation = null;
    });
  }

  Future<void> _persistProgress() async {
    final payload = {
      'puzzleIdx': _puzzleIdx,
      'totalScore': _totalScore,
      'streak': _streak,
      'solvedCount': _solvedCount,
      'hintsUsed': _hintsUsed,
      'levelResults': _levelResults.map((k, v) => MapEntry(k.toString(), v)),
      'currentBlocks': _blocks,
    };
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_prefsKey, jsonEncode(payload));
      await ref.read(gameRepositoryProvider).saveProgress(widget.gameSlug, payload);
    } catch (_) {}
  }

  void _moveBlock(int oldIndex, int newIndex) {
    if (widget.isPaused || _isCorrect == true || _isValidating) return;
    setState(() {
      if (newIndex > oldIndex) newIndex -= 1;
      final item = _blocks.removeAt(oldIndex);
      _blocks.insert(newIndex, item);
      _isCorrect = null;
    });
    _persistProgress();
  }

  void _stepBlock(int index, int delta) {
    final target = index + delta;
    if (target < 0 || target >= _blocks.length) return;
    if (widget.isPaused || _isCorrect == true || _isValidating) return;
    setState(() {
      final item = _blocks[index];
      _blocks[index] = _blocks[target];
      _blocks[target] = item;
      _isCorrect = null;
    });
    _persistProgress();
  }

  void _handleReset() {
    if (widget.isPaused || _isCorrect == true || _isValidating) return;
    _initPuzzle(_puzzleIdx);
    _persistProgress();
  }

  Future<void> _handleRevealSolution() async {
    if (_puzzles.isEmpty || _isValidating) return;
    final current = _puzzles[_puzzleIdx];
    final id = (current['id'] ?? current['_id'] ?? '').toString();
    setState(() => _isValidating = true);

    List<String>? solution;
    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            widget.gameSlug,
            id,
            _blocks,
          );
      if (res['solution'] is List) {
        solution = (res['solution'] as List).map((e) => e.toString()).toList();
      }
    } catch (_) {}

    if (solution == null && current['solution'] is List) {
      solution = (current['solution'] as List).map((e) => e.toString()).toList();
    }

    if (!mounted) return;
    setState(() {
      _isValidating = false;
      if (solution != null && solution.isNotEmpty) {
        _blocks = solution;
        _isRevealed = true;
      }
    });
  }

  Future<void> _checkAnswer() async {
    if (widget.isPaused || _isCorrect == true || _isValidating || _puzzles.isEmpty) return;

    final current = _puzzles[_puzzleIdx];
    final id = (current['id'] ?? current['_id'] ?? '').toString();
    setState(() {
      _isValidating = true;
      _attempts += 1;
    });

    bool matched = false;
    String? explanation;
    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            widget.gameSlug,
            id,
            _blocks,
          );
      if (res['success'] == true) {
        matched = res['isCorrect'] == true;
        explanation = res['explanation']?.toString();
      } else {
        matched = _localVerify(current);
      }
    } catch (_) {
      matched = _localVerify(current);
    }

    if (!mounted) return;

    if (matched) {
      final basePts = (current['points'] is num) ? (current['points'] as num).toInt() : 200;
      final earned = _isRevealed ? 0 : (basePts - (_attempts > 1 ? 30 : 0)).clamp(50, 300);
      setState(() {
        _isValidating = false;
        _isCorrect = true;
        _totalScore += earned;
        _solvedCount += 1;
        _streak += 1;
        _levelResults[_puzzleIdx] = true;
        _feedbackExplanation = explanation ?? (current['explanation'] ?? '').toString();
      });
      widget.onScoreUpdate(_totalScore);
      await _persistProgress();
    } else {
      setState(() {
        _isValidating = false;
        _isCorrect = false;
        _streak = 0;
        _feedbackExplanation = 'Order does not match execution flow. Adjust blocks or tap Reveal.';
      });
    }
  }

  bool _localVerify(Map<String, dynamic> current) {
    if (current['solution'] is List) {
      final expected = (current['solution'] as List).map((e) => e.toString().trim()).toList();
      if (expected.length != _blocks.length) return false;
      for (int i = 0; i < expected.length; i++) {
        if (expected[i] != _blocks[i].trim()) return false;
      }
      return true;
    }
    return false;
  }

  Future<void> _handleNext() async {
    if (_puzzleIdx + 1 < _puzzles.length) {
      _initPuzzle(_puzzleIdx + 1);
      await _persistProgress();
    } else {
      try {
        final prefs = await SharedPreferences.getInstance();
        await prefs.remove(_prefsKey);
        await ref.read(gameRepositoryProvider).clearProgress(widget.gameSlug);
      } catch (_) {}
      final pct = _puzzles.isEmpty ? 100 : ((_solvedCount / _puzzles.length) * 100).round();
      widget.onGameOver(_totalScore, {
        'solved': _solvedCount,
        'total': _puzzles.length,
        'accuracy': pct,
        'hintsUsed': _hintsUsed,
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isScramble = widget.gameSlug == 'code-scramble';
    final gameTitle = isScramble ? 'Code Scramble' : 'Code Puzzle';

    if (_isLoading) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 42, horizontal: 20),
        decoration: BoxDecoration(
          color: UnifiedGameColors.cardBg(isDark),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: UnifiedGameColors.outline(isDark)),
        ),
        child: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(color: UnifiedGameColors.headerBg),
            SizedBox(height: 14),
            Text('Loading code blocks...', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          ],
        ),
      );
    }

    if (_puzzles.isEmpty) {
      return const Center(child: Text('No code puzzles available for this filter.'));
    }

    final current = _puzzles[_puzzleIdx];
    final techKey = (current['technology'] ?? current['language'] ?? 'javascript').toString();
    final techLabel = techKey.toUpperCase();
    final diffLabel = (current['difficulty'] ?? widget.difficulty).toString();
    final fileName = extensionForTech(techKey);
    final points = (current['points'] is num) ? (current['points'] as num).toInt() : 200;
    final progress = (_puzzleIdx + 1) / _puzzles.length;

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _puzzleIdx + 1,
        totalChallenges: _puzzles.length,
        technologyLabel: techLabel,
        difficultyLabel: diffLabel,
        pointsReward: points,
        streak: _streak,
        title: (current['title'] ?? gameTitle).toString(),
        description: (current['description'] ?? 'Arrange the code blocks in exact execution order.').toString(),
        progressValue: progress,
        scoreLabel: 'SCORE: $_totalScore pts',
        metrics: [
          GameMetricChip(label: 'SOLVED', value: '$_solvedCount/${_puzzles.length}'),
          GameMetricChip(label: 'ATTEMPTS', value: '$_attempts'),
        ],
        hint: current['hints']?.toString(),
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: fileName,
        techLabel: techLabel,
        modeLabel: isScramble ? 'Unscramble lines' : 'Order blocks',
        footerSlot: UnifiedGameActionFooter(
          helperText: _isCorrect == true
              ? 'Ready for the next puzzle'
              : 'Drag blocks or use arrows to arrange lines top-to-bottom',
          onReset: _isCorrect == true ? null : _handleReset,
          resetEnabled: _isCorrect != true && !widget.isPaused && !_isValidating,
          onPrimary: _isCorrect == true
              ? _handleNext
              : ((widget.isPaused || _isValidating) ? null : _checkAnswer),
          primaryLabel: _isCorrect == true
              ? (_puzzleIdx + 1 < _puzzles.length ? 'Next Challenge' : 'Finish Round')
              : (_isValidating ? 'Checking...' : 'Check Solution'),
          isNext: _isCorrect == true,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ReorderableListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              padding: const EdgeInsets.all(14),
              buildDefaultDragHandles: false,
              itemCount: _blocks.length,
              onReorder: _moveBlock,
              itemBuilder: (context, index) {
                final line = _blocks[index];
                return Container(
                  key: ValueKey('block_${_puzzleIdx}_${index}_$line'),
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                  decoration: BoxDecoration(
                    color: _isCorrect == true
                        ? UnifiedGameColors.headerHover
                        : UnifiedGameColors.ideHeaderBg,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: _isCorrect == true
                          ? UnifiedGameColors.mintAccent
                          : UnifiedGameColors.ideBorder,
                    ),
                  ),
                  child: Row(
                    children: [
                      ReorderableDragStartListener(
                        index: index,
                        child: const Icon(
                          Icons.drag_indicator_rounded,
                          size: 18,
                          color: UnifiedGameColors.ideMuted,
                        ),
                      ),
                      const SizedBox(width: 6),
                      SizedBox(
                        width: 20,
                        child: Text(
                          '${index + 1}',
                          style: const TextStyle(
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: UnifiedGameColors.ideMuted,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: RichText(
                            text: TextSpan(
                              style: const TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 12.5,
                                color: UnifiedGameColors.ideText,
                              ),
                              children: highlightCodeSpans(line),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      InkWell(
                        onTap: index > 0 ? () => _stepBlock(index, -1) : null,
                        borderRadius: BorderRadius.circular(6),
                        child: Padding(
                          padding: const EdgeInsets.all(4),
                          child: Icon(
                            Icons.arrow_upward_rounded,
                            size: 15,
                            color: index > 0
                                ? UnifiedGameColors.mintAccent
                                : UnifiedGameColors.ideMuted.withValues(alpha: 0.35),
                          ),
                        ),
                      ),
                      InkWell(
                        onTap: index + 1 < _blocks.length ? () => _stepBlock(index, 1) : null,
                        borderRadius: BorderRadius.circular(6),
                        child: Padding(
                          padding: const EdgeInsets.all(4),
                          child: Icon(
                            Icons.arrow_downward_rounded,
                            size: 15,
                            color: index + 1 < _blocks.length
                                ? UnifiedGameColors.mintAccent
                                : UnifiedGameColors.ideMuted.withValues(alpha: 0.35),
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
            if (_isCorrect != null)
              UnifiedGameFeedbackBanner(
                isCorrect: _isCorrect == true,
                title: _isCorrect == true
                    ? (_isRevealed ? 'Solution Verified!' : 'Sequence Validated!')
                    : 'Sequence Out of Order',
                message: _feedbackExplanation ?? '',
                actionLabel: (_isCorrect == false && !_isRevealed) ? 'Reveal' : null,
                onAction: (_isCorrect == false && !_isRevealed) ? _handleRevealSolution : null,
              ),
          ],
        ),
      ),
      practiceGuide: UnifiedPracticeGuideSection(
        slug: widget.gameSlug,
        title: gameTitle,
      ),
    );
  }
}
