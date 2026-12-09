import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../providers/game_provider.dart';
import '../widgets/unified_game_widgets.dart';

class FlutterFindTheBug extends ConsumerStatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;

  const FlutterFindTheBug({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
  });

  @override
  ConsumerState<FlutterFindTheBug> createState() => _FlutterFindTheBugState();
}

class _FlutterFindTheBugState extends ConsumerState<FlutterFindTheBug> {
  static const List<Map<String, dynamic>> _fallbackChallenges = [
    {
      'id': 'ftb_js_1',
      'technology': 'javascript',
      'language': 'javascript',
      'difficulty': 'Beginner',
      'title': 'Off-By-One Array Iteration',
      'description': 'Locate the line causing an undefined out-of-bounds access.',
      'lines': [
        'function sumScores(scores) {',
        '  let total = 0;',
        '  for (let i = 0; i <= scores.length; i++) {',
        '    total += scores[i];',
        '  }',
        '  return total;',
        '}',
      ],
      'bugLine': 2,
      'fix': 'for (let i = 0; i < scores.length; i++) {',
      'hints': 'Arrays are 0-indexed. Stopping condition should exclude scores.length.',
      'explanation': 'Using <= iterates one index past the end, adding undefined to total (resulting in NaN).',
    },
    {
      'id': 'ftb_py_1',
      'technology': 'python',
      'language': 'python',
      'difficulty': 'Intermediate',
      'title': 'Mutable Default Argument Trap',
      'description': 'Identify the line causing state leakage across function calls.',
      'lines': [
        'def add_tag(tag, bucket=[]):',
        '    cleaned = tag.strip().lower()',
        '    if cleaned not in bucket:',
        '        bucket.append(cleaned)',
        '    return bucket',
      ],
      'bugLine': 0,
      'fix': 'def add_tag(tag, bucket=None):',
      'hints': 'Default expressions in Python def statements are evaluated once at definition time.',
      'explanation': 'Using [] as a default parameter shares the same list across every call. Use None instead.',
    },
    {
      'id': 'ftb_cs_1',
      'technology': 'csharp',
      'language': 'csharp',
      'difficulty': 'Intermediate',
      'title': 'String Null Comparison NullReference',
      'description': 'Find the line that throws when username is null.',
      'lines': [
        'public bool IsAdmin(string? username) {',
        '  if (username.Trim().ToLower() == "admin") {',
        '    return true;',
        '  }',
        '  return false;',
        '}',
      ],
      'bugLine': 1,
      'fix': 'if (string.Equals(username?.Trim(), "admin", StringComparison.OrdinalIgnoreCase)) {',
      'hints': 'Calling instance methods directly on a nullable string crashes when null is passed.',
      'explanation': 'username can be null. Calling username.Trim() without ?. triggers NullReferenceException.',
    },
    {
      'id': 'ftb_sql_1',
      'technology': 'sql',
      'language': 'sql',
      'difficulty': 'Advanced',
      'title': 'Aggregate Predicate in WHERE Clause',
      'description': 'Identify the invalid SQL filtering clause.',
      'lines': [
        'SELECT department_id, COUNT(*) AS staff_count',
        'FROM employees',
        'WHERE COUNT(*) > 5',
        'GROUP BY department_id',
        'ORDER BY staff_count DESC;',
      ],
      'bugLine': 2,
      'fix': 'HAVING COUNT(*) > 5',
      'hints': 'Aggregate filters run after grouping, not per-row.',
      'explanation': 'WHERE filters individual rows before GROUP BY. Aggregate conditions belong in HAVING.',
    },
  ];

  bool _isLoading = true;
  bool _isValidating = false;
  List<Map<String, dynamic>> _challenges = [];
  int _idx = 0;
  int? _selectedLine;
  bool _submitted = false;
  bool _isCorrect = false;
  int _score = 0;
  int _correctCount = 0;
  int _streak = 0;
  String? _verifiedFix;
  String? _verifiedExplanation;

  @override
  void initState() {
    super.initState();
    _loadChallenges();
  }

  Future<void> _loadChallenges() async {
    setState(() => _isLoading = true);
    List<Map<String, dynamic>> fetched = [];
    try {
      fetched = await ref.read(gameRepositoryProvider).getChallenges(
            'find-the-bug',
            technology: widget.technology != 'all' ? widget.technology : null,
            difficulty: widget.difficulty != 'All Levels' ? widget.difficulty : null,
          );
    } catch (_) {}

    final normalized = <Map<String, dynamic>>[];
    for (final raw in fetched) {
      final rawCode = (raw['code'] ?? '').toString();
      final lines = raw['lines'] is List
          ? (raw['lines'] as List).map((e) => e.toString()).toList()
          : (rawCode.isNotEmpty ? rawCode.split('\n') : <String>[]);
      if (lines.isEmpty) continue;
      normalized.add({
        ...raw,
        'id': (raw['id'] ?? raw['_id'] ?? 'ftb_${normalized.length}').toString(),
        'lines': lines,
        'bugLine': (raw['bugLine'] is num)
            ? (raw['bugLine'] as num).toInt()
            : ((raw['answer'] is num) ? (raw['answer'] as num).toInt() : 0),
      });
    }

    if (normalized.isEmpty) {
      final filtered = _fallbackChallenges.where((c) {
        final lang = (c['technology'] ?? c['language'] ?? '').toString().toLowerCase();
        final diff = (c['difficulty'] ?? 'Beginner').toString().toLowerCase();
        final techOk = widget.technology == 'all' || lang == widget.technology.toLowerCase();
        final diffOk = widget.difficulty == 'All Levels' || diff == widget.difficulty.toLowerCase();
        return techOk && diffOk;
      }).toList();
      normalized.addAll(filtered.isNotEmpty ? filtered : _fallbackChallenges);
    }

    if (!mounted) return;
    setState(() {
      _challenges = normalized;
      _idx = 0;
      _selectedLine = null;
      _submitted = false;
      _isCorrect = false;
      _isLoading = false;
    });
  }

  Future<void> _checkSelection() async {
    if (_selectedLine == null || _submitted || _isValidating || widget.isPaused) return;
    final challenge = _challenges[_idx];
    final id = (challenge['id'] ?? '').toString();
    setState(() => _isValidating = true);

    bool correct = false;
    String? fix = challenge['fix']?.toString();
    String? explanation = challenge['explanation']?.toString();
    int earnedPts = (challenge['points'] is num) ? (challenge['points'] as num).toInt() : 150;

    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            'find-the-bug',
            id,
            _selectedLine,
          );
      if (res['success'] == true) {
        correct = res['isCorrect'] == true;
        if (res['fix'] != null) fix = res['fix'].toString();
        if (res['explanation'] != null) explanation = res['explanation'].toString();
        if (res['points'] is num && (res['points'] as num).toInt() > 0) {
          earnedPts = (res['points'] as num).toInt();
        }
      } else {
        correct = _selectedLine == (challenge['bugLine'] as int);
      }
    } catch (_) {
      correct = _selectedLine == (challenge['bugLine'] as int);
    }

    if (!mounted) return;
    setState(() {
      _isValidating = false;
      _submitted = true;
      _isCorrect = correct;
      _verifiedFix = fix;
      _verifiedExplanation = explanation;
      if (correct) {
        _score += earnedPts;
        _correctCount += 1;
        _streak += 1;
      } else {
        _streak = 0;
      }
    });
    if (correct) {
      widget.onScoreUpdate(_score);
    }
  }

  void _nextChallenge() {
    if (_idx + 1 < _challenges.length) {
      setState(() {
        _idx += 1;
        _selectedLine = null;
        _submitted = false;
        _isCorrect = false;
        _verifiedFix = null;
        _verifiedExplanation = null;
      });
    } else {
      final accuracy = _challenges.isEmpty ? 100 : ((_correctCount / _challenges.length) * 100).round();
      widget.onGameOver(_score, {
        'solved': _correctCount,
        'total': _challenges.length,
        'accuracy': accuracy,
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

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
            Text('Loading bug scenarios...', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          ],
        ),
      );
    }

    if (_challenges.isEmpty) {
      return const Center(child: Text('No bug challenges available.'));
    }

    final challenge = _challenges[_idx];
    final techKey = (challenge['technology'] ?? challenge['language'] ?? 'javascript').toString();
    final techLabel = techKey.toUpperCase();
    final diffLabel = (challenge['difficulty'] ?? widget.difficulty).toString();
    final lines = (challenge['lines'] as List<dynamic>).map((e) => e.toString()).toList();
    final bugLine = (challenge['bugLine'] as int? ?? 0);
    final points = (challenge['points'] is num) ? (challenge['points'] as num).toInt() : 150;

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _idx + 1,
        totalChallenges: _challenges.length,
        technologyLabel: techLabel,
        difficultyLabel: diffLabel,
        pointsReward: points,
        streak: _streak,
        title: (challenge['title'] ?? 'Find the Bug').toString(),
        description: (challenge['description'] ?? 'Tap the exact line containing the defect.').toString(),
        progressValue: (_idx + 1) / _challenges.length,
        scoreLabel: 'SCORE: $_score pts',
        metrics: [
          GameMetricChip(label: 'FOUND', value: '$_correctCount/${_challenges.length}'),
        ],
        hint: challenge['hints']?.toString(),
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: extensionForTech(techKey),
        techLabel: techLabel,
        modeLabel: 'Tap buggy line',
        footerSlot: UnifiedGameActionFooter(
          helperText: _selectedLine != null
              ? 'Selected Line ${_selectedLine! + 1}'
              : 'Tap any code line in the editor above to flag the bug',
          onReset: _submitted ? null : () => setState(() => _selectedLine = null),
          resetEnabled: _selectedLine != null && !_isValidating && !widget.isPaused,
          onPrimary: _submitted
              ? _nextChallenge
              : ((_selectedLine != null && !_isValidating && !widget.isPaused)
                  ? _checkSelection
                  : null),
          primaryLabel: _submitted
              ? (_idx + 1 < _challenges.length ? 'Next Challenge' : 'Finish Round')
              : (_isValidating ? 'Checking...' : 'Check Bug Line'),
          isNext: _submitted,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  for (int i = 0; i < lines.length; i++)
                    InkWell(
                      onTap: (_submitted || _isValidating || widget.isPaused)
                          ? null
                          : () => setState(() => _selectedLine = i),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
                        decoration: BoxDecoration(
                          color: _submitted
                              ? (i == bugLine
                                  ? UnifiedGameColors.headerHover
                                  : (_selectedLine == i
                                      ? UnifiedGameColors.errorText.withValues(alpha: 0.45)
                                      : Colors.transparent))
                              : (_selectedLine == i
                                  ? UnifiedGameColors.ideBorder
                                  : Colors.transparent),
                          border: Border(
                            left: BorderSide(
                              color: _submitted && i == bugLine
                                  ? UnifiedGameColors.mintAccent
                                  : (_selectedLine == i
                                      ? UnifiedGameColors.goldAccent
                                      : Colors.transparent),
                              width: 3,
                            ),
                          ),
                        ),
                        child: Row(
                          children: [
                            SizedBox(
                              width: 24,
                              child: Text(
                                '${i + 1}',
                                textAlign: TextAlign.right,
                                style: TextStyle(
                                  fontFamily: 'monospace',
                                  fontSize: 11,
                                  fontWeight: (_selectedLine == i || (_submitted && i == bugLine))
                                      ? FontWeight.w700
                                      : FontWeight.w500,
                                  color: (_submitted && i == bugLine)
                                      ? UnifiedGameColors.mintAccent
                                      : UnifiedGameColors.ideMuted,
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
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
                                    children: highlightCodeSpans(lines[i]),
                                  ),
                                ),
                              ),
                            ),
                            if (_submitted && i == bugLine)
                              const Icon(
                                Icons.bug_report_rounded,
                                size: 16,
                                color: UnifiedGameColors.mintAccent,
                              )
                            else if (_selectedLine == i && !_submitted)
                              const Icon(
                                Icons.my_location_rounded,
                                size: 15,
                                color: UnifiedGameColors.goldAccent,
                              ),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
            ),
            if (_submitted)
              UnifiedGameFeedbackBanner(
                isCorrect: _isCorrect,
                title: _isCorrect
                    ? 'Bug Located on Line ${bugLine + 1}!'
                    : 'Not Quite — Bug Was on Line ${bugLine + 1}',
                message: _verifiedExplanation ?? '',
                codeFix: _verifiedFix,
              ),
          ],
        ),
      ),
      practiceGuide: const UnifiedPracticeGuideSection(
        slug: 'find-the-bug',
        title: 'Find the Bug',
      ),
    );
  }
}
