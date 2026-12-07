import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../providers/game_provider.dart';

class FlutterMissingCode extends ConsumerStatefulWidget {
  final void Function(int score, Map<String, dynamic> metadata) onGameOver;
  final void Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;

  const FlutterMissingCode({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    required this.isPaused,
    this.technology = 'all',
    this.difficulty = 'All Levels',
  });

  @override
  ConsumerState<FlutterMissingCode> createState() => _FlutterMissingCodeState();
}

class _FlutterMissingCodeState extends ConsumerState<FlutterMissingCode> {
  static const List<Map<String, dynamic>> _fallbackChallenges = [
    {
      'id': 'mc_1',
      'title': 'Promise All Settlement',
      'language': 'javascript',
      'technology': 'javascript',
      'technologyName': 'JavaScript',
      'difficulty': 'Beginner',
      'description': 'Fill in the missing token to complete working code.',
      'codeBefore': 'async function loadData() {\n    const [users, posts] = await Promise.',
      'blank': 'all',
      'codeAfter': '([\n        fetchUsers(),\n        fetchPosts()\n    ]);\n    return { users, posts };\n}',
      'options': ['all', 'race', 'any', 'resolve'],
      'explanation':
          'Promise.all accepts an iterable of promises and fulfills only when all of the input promises have fulfilled.',
      'points': 200,
    },
    {
      'id': 'mc_2',
      'title': 'Python List Comprehension Filtering',
      'language': 'python',
      'technology': 'python',
      'technologyName': 'Python',
      'difficulty': 'Beginner',
      'description': 'Supply the missing conditional keyword in this list comprehension.',
      'codeBefore': 'numbers = [1, 2, 3, 4, 5, 6]\nevens = [n for n in numbers ',
      'blank': 'if',
      'codeAfter': ' n % 2 == 0]\nprint(evens)',
      'options': ['if', 'where', 'filter', 'when'],
      'explanation':
          'In Python, the if keyword filters items in a list comprehension: [expr for item in iterable if condition].',
      'points': 200,
    },
    {
      'id': 'mc_3',
      'title': 'SQL Aggregate Group Filtering',
      'language': 'sql',
      'technology': 'sql',
      'technologyName': 'SQL',
      'difficulty': 'Intermediate',
      'description': 'Which clause filters aggregated group results?',
      'codeBefore': 'SELECT department, COUNT(*)\nFROM employees\nGROUP BY department\n',
      'blank': 'HAVING',
      'codeAfter': ' COUNT(*) >= 5;',
      'options': ['HAVING', 'WHERE', 'LIMIT', 'FILTER'],
      'explanation':
          'HAVING filters rows AFTER aggregation has occurred, whereas WHERE filters rows BEFORE aggregation.',
      'points': 200,
    },
    {
      'id': 'mc_4',
      'title': 'React Stateful Counter Hook',
      'language': 'javascript',
      'technology': 'react',
      'technologyName': 'React.js',
      'difficulty': 'Beginner',
      'description': 'Import the React hook used to store local component state.',
      'codeBefore': 'import React, { ',
      'blank': 'useState',
      'codeAfter':
          " } from 'react';\n\nfunction Counter() {\n    const [count, setCount] = useState(0);\n    return <button onClick={() => setCount(c => c + 1)}>{count}</button>;\n}",
      'options': ['useState', 'useEffect', 'useMemo', 'useReducer'],
      'explanation':
          'useState is the core React hook that declares local state variables that persist across re-renders.',
      'points': 200,
    },
  ];

  static const Set<String> _syntaxKeywords = {
    'async', 'await', 'function', 'const', 'let', 'var', 'return', 'import', 'from',
    'export', 'default', 'for', 'in', 'if', 'else', 'elif', 'def', 'print', 'while',
    'switch', 'case', 'break', 'class', 'public', 'private', 'protected', 'static',
    'void', 'using', 'new', 'try', 'catch', 'finally', 'throw', 'true', 'false',
    'null', 'undefined', 'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER',
    'ASC', 'DESC', 'LIMIT', 'JOIN', 'ON', 'AS', 'COUNT', 'SUM', 'AVG', 'INTO',
    'VALUES', 'INSERT', 'UPDATE',
  };

  static const Map<String, String> _fileExtensions = {
    'javascript': 'snippet.js',
    'js': 'snippet.js',
    'typescript': 'snippet.ts',
    'ts': 'snippet.ts',
    'react': 'Component.jsx',
    'nextjs': 'page.jsx',
    'python': 'snippet.py',
    'sql': 'query.sql',
    'mysql': 'query.sql',
    'postgresql': 'query.sql',
    'csharp': 'Program.cs',
    'php': 'index.php',
    'laravel': 'Controller.php',
    'dart': 'main.dart',
    'flutter': 'widget.dart',
    'html': 'index.html',
    'css': 'styles.css',
  };

  List<Map<String, dynamic>> _challenges = List<Map<String, dynamic>>.from(_fallbackChallenges);
  int _challengeIdx = 0;
  String? _selectedOption;
  bool _isSubmitted = false;
  bool _isValidating = false;
  bool _isLoading = true;
  bool _isCorrect = false;
  String? _verifiedExplanation;
  int _score = 0;
  int _correctCount = 0;

  @override
  void initState() {
    super.initState();
    _loadChallenges();
  }

  Map<String, dynamic> _normalizeChallenge(Map<String, dynamic> item) {
    Map<String, dynamic> parsedContent = {};
    final rawContent = item['content'];
    if (rawContent is String && rawContent.trim().startsWith('{')) {
      try {
        final decoded = jsonDecode(rawContent);
        if (decoded is Map) {
          parsedContent = Map<String, dynamic>.from(decoded);
        }
      } catch (_) {}
    } else if (rawContent is Map) {
      parsedContent = Map<String, dynamic>.from(rawContent);
    }

    String codeBefore = (item['codeBefore'] ?? parsedContent['codeBefore'] ?? '').toString();
    String codeAfter = (item['codeAfter'] ?? parsedContent['codeAfter'] ?? '').toString();
    final rawCode = (item['code'] ??
            parsedContent['code'] ??
            (rawContent is String && !rawContent.trim().startsWith('{') ? rawContent : ''))
        .toString();

    if (codeBefore.isEmpty && codeAfter.isEmpty && rawCode.isNotEmpty) {
      final blankMatch = RegExp(r'_{3,}').firstMatch(rawCode);
      if (blankMatch != null) {
        codeBefore = rawCode.substring(0, blankMatch.start);
        codeAfter = rawCode.substring(blankMatch.end);
      } else {
        codeBefore = rawCode;
      }
    }

    final rawOpts = item['options'] ?? parsedContent['options'];
    final List<String> options = rawOpts is List && rawOpts.isNotEmpty
        ? rawOpts.map((e) => e.toString()).toList()
        : const ['token_a', 'token_b', 'token_c', 'token_d'];

    return {
      ...item,
      'codeBefore': codeBefore,
      'codeAfter': codeAfter,
      'blank': (item['blank'] ??
              parsedContent['blank'] ??
              parsedContent['blankToken'] ??
              item['solution'] ??
              '')
          .toString(),
      'options': options,
      'explanation': (item['explanation'] ??
              parsedContent['explanation'] ??
              'Supplying the proper keyword restores syntax and semantic meaning.')
          .toString(),
      'points': (item['points'] is num) ? (item['points'] as num).toInt() : 200,
    };
  }

  Future<void> _loadChallenges() async {
    setState(() => _isLoading = true);
    try {
      final res = await ref.read(gameRepositoryProvider).getChallenges(
            'missing-code',
            technology: widget.technology != 'all' ? widget.technology : null,
            difficulty: widget.difficulty != 'All Levels' ? widget.difficulty : null,
          );

      if (!mounted) return;
      if (res.isNotEmpty) {
        setState(() {
          _challenges = res.map(_normalizeChallenge).toList();
          _challengeIdx = 0;
          _selectedOption = null;
          _isSubmitted = false;
          _verifiedExplanation = null;
          _isLoading = false;
        });
        return;
      }
    } catch (_) {}

    if (!mounted) return;
    final tech = widget.technology.toLowerCase();
    final diff = widget.difficulty.toLowerCase();
    var filtered = _fallbackChallenges.where((c) {
      final techMatch = tech == 'all' || (c['technology'] ?? '').toString().toLowerCase() == tech;
      final diffMatch =
          widget.difficulty == 'All Levels' || (c['difficulty'] ?? '').toString().toLowerCase() == diff;
      return techMatch && diffMatch;
    }).toList();

    if (filtered.isEmpty) {
      filtered = List<Map<String, dynamic>>.from(_fallbackChallenges);
    }

    setState(() {
      _challenges = filtered;
      _challengeIdx = 0;
      _selectedOption = null;
      _isSubmitted = false;
      _verifiedExplanation = null;
      _isLoading = false;
    });
  }

  Future<void> _handleSubmit() async {
    if (_selectedOption == null || _isSubmitted || widget.isPaused || _isValidating) return;

    setState(() => _isValidating = true);
    final challenge = _challenges[_challengeIdx];
    final expected = (challenge['blank'] ?? '').toString().trim();
    bool isMatch = false;
    String explanation = (challenge['explanation'] ?? '').toString();

    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            'missing-code',
            (challenge['id'] ?? '').toString(),
            _selectedOption,
          );
      if (res['success'] == true && res['isCorrect'] is bool) {
        isMatch = res['isCorrect'] as bool;
        if (res['explanation'] != null && res['explanation'].toString().isNotEmpty) {
          explanation = res['explanation'].toString();
        }
      } else if (expected.isNotEmpty) {
        isMatch = _selectedOption!.trim() == expected;
      }
    } catch (_) {
      isMatch = expected.isNotEmpty && _selectedOption!.trim() == expected;
    }

    if (!mounted) return;
    final pts = (challenge['points'] is num) ? (challenge['points'] as num).toInt() : 200;

    setState(() {
      _isValidating = false;
      _isSubmitted = true;
      _isCorrect = isMatch;
      _verifiedExplanation = explanation;
      if (isMatch) {
        _score += pts;
        _correctCount += 1;
      }
    });

    if (isMatch) {
      widget.onScoreUpdate(_score);
    }
  }

  void _handleNext() {
    if (_challengeIdx + 1 < _challenges.length) {
      setState(() {
        _challengeIdx++;
        _selectedOption = null;
        _isSubmitted = false;
        _isCorrect = false;
        _verifiedExplanation = null;
      });
    } else {
      final total = _challenges.length;
      final accuracy = total > 0 ? ((_correctCount / total) * 100).round() : 100;
      widget.onGameOver(_score, {
        'challengesCompleted': total,
        'correctCount': _correctCount,
        'accuracy': accuracy,
        'technology': widget.technology,
      });
    }
  }

  List<TextSpan> _highlightLine(String text) {
    if (text.isEmpty) return const [TextSpan(text: '')];
    final tokenRegex = RegExp(
      r'''(\/\/[^\n]*|#[^\n]*|--[^\n]*|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b)''',
    );
    final spans = <TextSpan>[];
    int lastIndex = 0;

    for (final match in tokenRegex.allMatches(text)) {
      if (match.start > lastIndex) {
        spans.add(TextSpan(
          text: text.substring(lastIndex, match.start),
          style: const TextStyle(color: Color(0xFFE2E8F0)),
        ));
      }
      final token = match.group(0)!;
      Color color = const Color(0xFFF1F5F9);
      FontWeight weight = FontWeight.w500;
      FontStyle style = FontStyle.normal;

      if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--')) {
        color = const Color(0xFF86EFAC).withValues(alpha: 0.65);
        style = FontStyle.italic;
      } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
        color = const Color(0xFFFCD34D);
      } else if (_syntaxKeywords.contains(token)) {
        color = const Color(0xFFC4B5FD);
        weight = FontWeight.w700;
      } else if (RegExp(r'^\d').hasMatch(token)) {
        color = const Color(0xFF5EEAD4);
      }

      spans.add(TextSpan(
        text: token,
        style: TextStyle(
          color: color,
          fontWeight: weight,
          fontStyle: style,
          fontFamily: 'monospace',
        ),
      ));
      lastIndex = match.end;
    }

    if (lastIndex < text.length) {
      spans.add(TextSpan(
        text: text.substring(lastIndex),
        style: const TextStyle(color: Color(0xFFE2E8F0)),
      ));
    }
    return spans;
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (_isLoading) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 42, horizontal: 20),
        decoration: BoxDecoration(
          color: context.cardBgColor,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: context.borderColor),
        ),
        child: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(color: AppColors.primary),
            SizedBox(height: 14),
            Text(
              'Loading coding syntax gaps...',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
            ),
          ],
        ),
      );
    }

    final challenge = _challenges[_challengeIdx];
    final techKey = (challenge['technology'] ?? challenge['language'] ?? 'javascript').toString().toLowerCase();
    final techLabel =
        (challenge['technologyName'] ?? challenge['language'] ?? 'Code').toString().toUpperCase();
    final diffLabel = (challenge['difficulty'] ?? widget.difficulty).toString();
    final fileName = _fileExtensions[techKey] ?? 'snippet.code';
    final options = (challenge['options'] as List<dynamic>).map((e) => e.toString()).toList();
    final progress = _challenges.isNotEmpty ? (_challengeIdx + 1) / _challenges.length : 1.0;

    final codeBefore = (challenge['codeBefore'] ?? '').toString();
    final codeAfter = (challenge['codeAfter'] ?? '').toString();
    const blankSentinel = '\u0000__BLANK__\u0000';
    final lines = '$codeBefore$blankSentinel$codeAfter'.split('\n');

    final Color slotBg = _isSubmitted
        ? (_isCorrect ? const Color(0xFF10B981).withValues(alpha: 0.25) : const Color(0xFFF43F5E).withValues(alpha: 0.25))
        : (_selectedOption != null
            ? const Color(0xFF7C3AED).withValues(alpha: 0.35)
            : const Color(0xFF7C3AED).withValues(alpha: 0.16));
    final Color slotBorder = _isSubmitted
        ? (_isCorrect ? const Color(0xFF34D399) : const Color(0xFFFB7185))
        : const Color(0xFFA78BFA);

    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        color: isDark ? context.cardBgColor : Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: isDark ? context.borderColor : AppColors.primary.withValues(alpha: 0.10),
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.primary.withValues(alpha: isDark ? 0.12 : 0.06),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Top gradient accent strip
            Container(
              height: 5,
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [AppColors.primary, Color(0xFF10B981), Color(0xFF7C3AED)],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header metadata + Score pill
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Wrap(
                              spacing: 6,
                              runSpacing: 6,
                              crossAxisAlignment: WrapCrossAlignment.center,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: isDark ? AppColors.darkGameBadgeBg : AppColors.gameBadgeBg,
                                    borderRadius: BorderRadius.circular(20),
                                    border: Border.all(
                                      color: isDark ? AppColors.darkGameBadgeBorder : AppColors.gameBadgeBorder,
                                    ),
                                  ),
                                  child: Text(
                                    techLabel,
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w900,
                                      letterSpacing: 0.6,
                                      color: isDark ? AppColors.darkGameBadgeText : AppColors.gameBadgeText,
                                    ),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: isDark
                                        ? const Color(0xFF10B981).withValues(alpha: 0.16)
                                        : const Color(0xFFECF7F2),
                                    borderRadius: BorderRadius.circular(20),
                                    border: Border.all(
                                      color: const Color(0xFF10B981).withValues(alpha: 0.3),
                                    ),
                                  ),
                                  child: Text(
                                    diffLabel,
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w800,
                                      color: isDark ? const Color(0xFF6EE7B7) : AppColors.primary,
                                    ),
                                  ),
                                ),
                                Text(
                                  'Challenge ${_challengeIdx + 1} of ${_challenges.length}',
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w600,
                                    color: context.textSecondaryColor,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              (challenge['title'] ?? 'Missing Code').toString(),
                              style: TextStyle(
                                fontSize: 17,
                                fontWeight: FontWeight.w900,
                                color: context.textPrimaryColor,
                                height: 1.2,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              (challenge['description'] ?? 'Fill in the missing token to complete working code.')
                                  .toString(),
                              style: TextStyle(
                                fontSize: 12,
                                color: context.textSecondaryColor,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
                        decoration: BoxDecoration(
                          color: isDark
                              ? const Color(0xFF10B981).withValues(alpha: 0.12)
                              : const Color(0xFFF4FAF7),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: AppColors.primary.withValues(alpha: isDark ? 0.35 : 0.12),
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text(
                              'SCORE',
                              style: TextStyle(
                                fontSize: 9,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 0.6,
                                color: context.textSecondaryColor,
                              ),
                            ),
                            Text(
                              '$_score pts',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w900,
                                fontFamily: 'monospace',
                                color: isDark ? const Color(0xFF34D399) : AppColors.primary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // Progress Bar
                  ClipRRect(
                    borderRadius: BorderRadius.circular(99),
                    child: LinearProgressIndicator(
                      value: progress,
                      minHeight: 5,
                      backgroundColor: isDark ? AppColors.darkMutedBg : const Color(0xFFE7F2EC),
                      valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF7C3AED)),
                    ),
                  ),
                  const SizedBox(height: 14),

                  // Dark IDE Code Editor Box
                  Container(
                    width: double.infinity,
                    decoration: BoxDecoration(
                      color: const Color(0xFF0E1D19),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFF1E3B33)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          decoration: const BoxDecoration(
                            color: Color(0xFF0A1613),
                            borderRadius: BorderRadius.vertical(top: Radius.circular(15)),
                            border: Border(bottom: BorderSide(color: Color(0xFF1E3B33))),
                          ),
                          child: Row(
                            children: [
                              _dot(const Color(0xFFFB7185)),
                              const SizedBox(width: 5),
                              _dot(const Color(0xFFFBBF24)),
                              const SizedBox(width: 5),
                              _dot(const Color(0xFF34D399)),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  fileName,
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontFamily: 'monospace',
                                    color: Colors.white.withValues(alpha: 0.72),
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                decoration: BoxDecoration(
                                  color: const Color(0xFF7C3AED).withValues(alpha: 0.25),
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: const Color(0xFFA78BFA).withValues(alpha: 0.4)),
                                ),
                                child: const Text(
                                  'MISSING TOKEN',
                                  style: TextStyle(
                                    fontSize: 9,
                                    fontWeight: FontWeight.w800,
                                    color: Color(0xFFDDD6FE),
                                    letterSpacing: 0.5,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              for (int i = 0; i < lines.length; i++)
                                Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 1.5),
                                  child: Row(
                                    crossAxisAlignment: CrossAxisAlignment.center,
                                    children: [
                                      SizedBox(
                                        width: 22,
                                        child: Text(
                                          '${i + 1}',
                                          textAlign: TextAlign.right,
                                          style: TextStyle(
                                            fontSize: 11,
                                            fontFamily: 'monospace',
                                            color: const Color(0xFF86EFAC).withValues(alpha: 0.4),
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      if (!lines[i].contains(blankSentinel))
                                        RichText(
                                          text: TextSpan(
                                            style: const TextStyle(
                                              fontSize: 12.5,
                                              fontFamily: 'monospace',
                                              height: 1.55,
                                            ),
                                            children: _highlightLine(lines[i]),
                                          ),
                                        )
                                      else
                                        RichText(
                                          text: TextSpan(
                                            style: const TextStyle(
                                              fontSize: 12.5,
                                              fontFamily: 'monospace',
                                              height: 1.55,
                                            ),
                                            children: [
                                              ..._highlightLine(lines[i].split(blankSentinel).first),
                                              WidgetSpan(
                                                alignment: PlaceholderAlignment.middle,
                                                child: Container(
                                                  margin: const EdgeInsets.symmetric(horizontal: 3),
                                                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 2),
                                                  decoration: BoxDecoration(
                                                    color: slotBg,
                                                    borderRadius: BorderRadius.circular(7),
                                                    border: Border.all(color: slotBorder, width: 1.2),
                                                  ),
                                                  child: Text(
                                                    _selectedOption ?? '_____',
                                                    style: const TextStyle(
                                                      fontSize: 12,
                                                      fontFamily: 'monospace',
                                                      fontWeight: FontWeight.w900,
                                                      color: Colors.white,
                                                    ),
                                                  ),
                                                ),
                                              ),
                                              ..._highlightLine(
                                                lines[i].split(blankSentinel).skip(1).join(''),
                                              ),
                                            ],
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Select Token Grid
                  Text(
                    'SELECT MISSING KEYWORD OR TOKEN:',
                    style: TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.6,
                      color: context.textSecondaryColor,
                    ),
                  ),
                  const SizedBox(height: 8),
                  LayoutBuilder(
                    builder: (context, constraints) {
                      final cols = constraints.maxWidth >= 500 ? 4 : 2;
                      final spacing = 10.0;
                      final itemWidth = (constraints.maxWidth - spacing * (cols - 1)) / cols;
                      return Wrap(
                        spacing: spacing,
                        runSpacing: spacing,
                        children: options.map((opt) {
                          final isSelected = _selectedOption == opt;
                          final isAnswer = _isSubmitted && isSelected && _isCorrect;
                          final isWrong = _isSubmitted && isSelected && !_isCorrect;

                          Color bg = isDark ? context.mutedBgColor : const Color(0xFFF6FAF8);
                          Color border = isDark ? context.borderColor : AppColors.primary.withValues(alpha: 0.12);
                          Color textCol = context.textPrimaryColor;

                          if (isAnswer) {
                            bg = const Color(0xFF10B981).withValues(alpha: 0.15);
                            border = const Color(0xFF10B981);
                            textCol = isDark ? const Color(0xFF6EE7B7) : const Color(0xFF065F46);
                          } else if (isWrong) {
                            bg = const Color(0xFFF43F5E).withValues(alpha: 0.15);
                            border = const Color(0xFFF43F5E);
                            textCol = isDark ? const Color(0xFFFDA4AF) : const Color(0xFF9F1239);
                          } else if (isSelected) {
                            bg = const Color(0xFF7C3AED).withValues(alpha: isDark ? 0.25 : 0.12);
                            border = const Color(0xFF7C3AED);
                            textCol = isDark ? const Color(0xFFEDE9FE) : const Color(0xFF4C1D95);
                          }

                          return SizedBox(
                            width: itemWidth,
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 160),
                              curve: Curves.easeOut,
                              decoration: BoxDecoration(
                                color: bg,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                  color: border,
                                  width: isSelected || isAnswer || isWrong ? 1.7 : 1.0,
                                ),
                              ),
                              child: InkWell(
                                borderRadius: BorderRadius.circular(14),
                                onTap: (_isSubmitted || widget.isPaused || _isValidating)
                                    ? null
                                    : () => setState(() => _selectedOption = opt),
                                child: Padding(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 13),
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      if (isAnswer) ...[
                                        const Icon(Icons.check_circle_rounded, size: 15, color: Color(0xFF10B981)),
                                        const SizedBox(width: 5),
                                      ] else if (isWrong) ...[
                                        const Icon(Icons.cancel_rounded, size: 15, color: Color(0xFFF43F5E)),
                                        const SizedBox(width: 5),
                                      ],
                                      Flexible(
                                        child: Text(
                                          opt,
                                          style: TextStyle(
                                            fontSize: 13,
                                            fontFamily: 'monospace',
                                            fontWeight: FontWeight.w800,
                                            color: textCol,
                                          ),
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      );
                    },
                  ),

                  // Verification Feedback Banner
                  if (_isSubmitted) ...[
                    const SizedBox(height: 14),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(13),
                      decoration: BoxDecoration(
                        color: (_isCorrect ? const Color(0xFF10B981) : const Color(0xFFF43F5E))
                            .withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: (_isCorrect ? const Color(0xFF10B981) : const Color(0xFFF43F5E))
                              .withValues(alpha: 0.45),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(
                                _isCorrect ? Icons.check_circle_rounded : Icons.cancel_rounded,
                                size: 18,
                                color: _isCorrect ? const Color(0xFF10B981) : const Color(0xFFF43F5E),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _isCorrect
                                      ? 'Syntax Restored! (+${challenge['points'] ?? 200} pts)'
                                      : 'Incorrect Token (Correct: ${challenge['blank'] ?? 'Specified keyword'})',
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w900,
                                    color: _isCorrect
                                        ? (isDark ? const Color(0xFF6EE7B7) : const Color(0xFF065F46))
                                        : (isDark ? const Color(0xFFFDA4AF) : const Color(0xFF9F1239)),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Text(
                            _verifiedExplanation ?? (challenge['explanation'] ?? '').toString(),
                            style: TextStyle(
                              fontSize: 12,
                              height: 1.45,
                              color: context.textSecondaryColor,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],

                  const SizedBox(height: 16),
                  const Divider(height: 1),
                  const SizedBox(height: 12),

                  // Action Row + Purple Gradient CTA
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        _selectedOption != null ? 'Selected token: $_selectedOption' : 'Pick a token to continue',
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                          color: context.textSecondaryColor,
                        ),
                      ),
                      const SizedBox(height: 10),
                      if (!_isSubmitted)
                        Opacity(
                          opacity: (_selectedOption == null || widget.isPaused || _isValidating) ? 0.5 : 1.0,
                          child: Container(
                            decoration: BoxDecoration(
                              gradient: const LinearGradient(
                                colors: [Color(0xFF7C3AED), Color(0xFF6D28D9), Color(0xFF4F46E5)],
                              ),
                              borderRadius: BorderRadius.circular(14),
                              boxShadow: _selectedOption != null
                                  ? [
                                      BoxShadow(
                                        color: const Color(0xFF7C3AED).withValues(alpha: 0.3),
                                        blurRadius: 12,
                                        offset: const Offset(0, 4),
                                      ),
                                    ]
                                  : null,
                            ),
                            child: ElevatedButton.icon(
                              onPressed: (_selectedOption == null || widget.isPaused || _isValidating)
                                  ? null
                                  : _handleSubmit,
                              icon: _isValidating
                                  ? const SizedBox(
                                      width: 15,
                                      height: 15,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                        color: Colors.white,
                                      ),
                                    )
                                  : const Icon(Icons.auto_awesome_rounded, size: 16),
                              label: Text(
                                _isValidating ? 'VERIFYING...' : 'SUBMIT ANSWER',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w900,
                                  fontSize: 12.5,
                                  letterSpacing: 0.7,
                                ),
                              ),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.transparent,
                                shadowColor: Colors.transparent,
                                foregroundColor: Colors.white,
                                disabledForegroundColor: Colors.white70,
                                disabledBackgroundColor: Colors.transparent,
                                padding: const EdgeInsets.symmetric(vertical: 14),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                              ),
                            ),
                          ),
                        )
                      else
                        ElevatedButton.icon(
                          onPressed: _handleNext,
                          icon: const Icon(Icons.arrow_forward_rounded, size: 17),
                          label: Text(
                            _challengeIdx + 1 < _challenges.length ? 'NEXT CHALLENGE' : 'FINISH ROUND',
                            style: const TextStyle(
                              fontWeight: FontWeight.w900,
                              fontSize: 12.5,
                              letterSpacing: 0.7,
                            ),
                          ),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primary,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 14),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _dot(Color color) {
    return Container(
      width: 9,
      height: 9,
      decoration: BoxDecoration(color: color, shape: BoxShape.circle),
    );
  }
}
