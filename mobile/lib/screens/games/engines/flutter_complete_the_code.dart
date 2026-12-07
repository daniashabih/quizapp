import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../providers/game_provider.dart';

class FlutterCompleteTheCode extends ConsumerStatefulWidget {
  final void Function(int score, Map<String, dynamic> metadata) onGameOver;
  final void Function(int score) onScoreUpdate;
  final bool isPaused;
  final bool isMuted;
  final String technology;
  final String difficulty;

  const FlutterCompleteTheCode({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    required this.isPaused,
    this.isMuted = false,
    this.technology = 'csharp',
    this.difficulty = 'All Levels',
  });

  @override
  ConsumerState<FlutterCompleteTheCode> createState() =>
      _FlutterCompleteTheCodeState();
}

class _FlutterCompleteTheCodeState
    extends ConsumerState<FlutterCompleteTheCode> {
  final TextEditingController _textInputCtrl = TextEditingController();
  final FocusNode _inputFocusNode = FocusNode();

  List<Map<String, dynamic>> _allChallenges = [];
  String _trackFilter = 'all'; // 'all' | 'workbook'
  int _currentIdx = 0;
  String _selectedDifficulty = 'All Levels';
  bool _isInputModeType = false; // false = choice buttons, true = text input
  String? _selectedOption;
  bool _isSubmitted = false;
  bool _isValidating = false;
  bool _isLoading = true;
  bool _showHint = false;
  bool _showResultScreen = false;

  Map<String, dynamic>? _feedback;
  int _score = 0;
  int _streak = 0;
  int _maxStreak = 0;
  int _correctCount = 0;
  int _incorrectCount = 0;
  int _earnedStreakBonus = 0;

  static const Set<String> _csharpKeywords = {
    'using', 'namespace', 'class', 'struct', 'record', 'interface', 'enum',
    'public', 'private', 'protected', 'internal', 'static', 'readonly',
    'const', 'virtual', 'override', 'abstract', 'sealed', 'async', 'await',
    'new', 'this', 'base', 'return', 'if', 'else', 'switch', 'case', 'break',
    'continue', 'default', 'for', 'foreach', 'in', 'while', 'do', 'try',
    'catch', 'finally', 'throw', 'get', 'set', 'void', 'null', 'true',
    'false', 'var', 'out', 'ref',
  };

  static const Set<String> _csharpTypes = {
    'string', 'int', 'double', 'float', 'decimal', 'bool', 'char', 'long',
    'byte', 'object', 'Console', 'Math', 'Convert', 'Exception',
    'DivideByZeroException', 'Program', 'List', 'Dictionary', 'Action', 'Func',
  };

  static final RegExp _tokenRegex = RegExp(
    r'(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)',
  );

  // Offline fallback challenge set covering beginner, intermediate, advanced C#
  static const List<Map<String, dynamic>> _fallbackChallenges = [
    {
      'id': 'csharp_ctc_001',
      'title': 'String Variable Declaration',
      'description': 'Declare a string variable to store the name "Hangbug".',
      'difficulty': 'Beginner',
      'topic': 'Variables and data types',
      'codeBefore':
          'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        ',
      'blank': 'string',
      'codeAfter':
          ' name = "Hangbug";\n        Console.WriteLine(name);\n    }\n}',
      'solution': 'string',
      'options': ['string', 'int', 'bool', 'double'],
      'hints': 'Textual data in C# uses the string keyword.',
      'explanation':
          'In C#, `string` represents a sequence of characters and is an alias for the System.String class.',
      'points': 100,
      'order': 1,
    },
    {
      'id': 'csharp_ctc_008',
      'title': 'Standard Console Class',
      'description': 'Complete the standard output class in the System namespace.',
      'difficulty': 'Beginner',
      'topic': 'Console input/output',
      'codeBefore':
          'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        ',
      'blank': 'Console',
      'codeAfter': '.WriteLine("Hello Hangbug!");\n    }\n}',
      'solution': 'Console',
      'options': ['Console', 'System', 'Terminal', 'Print'],
      'hints': 'The standard I/O class located in the System namespace.',
      'explanation':
          '`Console.WriteLine()` outputs the specified data followed by a line terminator.',
      'points': 100,
      'order': 8,
    },
    {
      'id': 'csharp_ctc_015',
      'title': 'Greater Than or Equal Comparison',
      'description': 'Check if age is at least 18.',
      'difficulty': 'Beginner',
      'topic': 'Operators',
      'codeBefore': 'int age = 20;\n\nif (age ',
      'blank': '>=',
      'codeAfter': ' 18)\n{\n    Console.WriteLine("Adult");\n}',
      'solution': '>=',
      'options': ['>=', '<=', '==', '!='],
      'hints': 'Relational operator for greater than or equal to.',
      'explanation':
          'The `>=` operator returns true if the left operand is greater than or equal to the right operand.',
      'points': 100,
      'order': 15,
    },
    {
      'id': 'csharp_ctc_029',
      'title': 'For Loop Upper Bound',
      'description': 'Run the loop 5 times for i = 0 through 4.',
      'difficulty': 'Beginner',
      'topic': 'Basic loops',
      'codeBefore': 'for (int i = 0; i ',
      'blank': '<',
      'codeAfter': ' 5; i++)\n{\n    Console.WriteLine(i);\n}',
      'solution': '<',
      'options': ['<', '>', '==', '!='],
      'hints': 'Less than relational operator.',
      'explanation':
          'The condition `i < 5` runs iterations for i = 0, 1, 2, 3, 4, executing the body 5 times.',
      'points': 100,
      'order': 29,
    },
    {
      'id': 'csharp_ctc_036',
      'title': 'Single-Dimensional Array Declaration',
      'description': 'Declare an integer array of size 5.',
      'difficulty': 'Intermediate',
      'topic': 'Arrays',
      'codeBefore':
          'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        ',
      'blank': 'int[]',
      'codeAfter':
          ' numbers = new int[5];\n        numbers[0] = 10;\n        Console.WriteLine(numbers[0]);\n    }\n}',
      'solution': 'int[]',
      'options': ['int[]', 'int()', 'Array<int>', 'int{}'],
      'hints': 'In C#, array brackets follow the element type.',
      'explanation':
          'In C#, `type[]` declares a single-dimensional array of elements of the specified type.',
      'points': 150,
      'order': 36,
    },
    {
      'id': 'csharp_ctc_048',
      'title': 'Method Void Return Type',
      'description': 'Specify that Log returns no value.',
      'difficulty': 'Intermediate',
      'topic': 'Methods and parameters',
      'codeBefore': 'class Logger\n{\n    public ',
      'blank': 'void',
      'codeAfter': ' Log(string msg)\n    {\n        Console.WriteLine(msg);\n    }\n}',
      'solution': 'void',
      'options': ['void', 'null', 'empty', 'unit'],
      'hints': 'Standard keyword signifying no return value.',
      'explanation': '`void` specifies that a method does not return a value when called.',
      'points': 150,
      'order': 48,
    },
    {
      'id': 'csharp_ctc_091',
      'title': 'LINQ Where Filtering Extension',
      'description': 'Filter even numbers using LINQ.',
      'difficulty': 'Advanced',
      'topic': 'LINQ',
      'codeBefore':
          'using System.Linq;\n\nint[] numbers = { 1, 2, 3, 4, 5, 6 };\nvar evens = numbers.',
      'blank': 'Where',
      'codeAfter': '(n => n % 2 == 0);\nConsole.WriteLine(evens.Count());',
      'solution': 'Where',
      'options': ['Where', 'Filter', 'FindAll', 'Select'],
      'hints': 'Standard LINQ method equivalent to SQL WHERE.',
      'explanation': '`Where()` filters a sequence of values based on a predicate function.',
      'points': 200,
      'order': 91,
    },
    {
      'id': 'csharp_ctc_106',
      'title': 'Variables and Data Types (Sara)',
      'description': 'Fill in the correct data type for percentage = 87.5.',
      'difficulty': 'Beginner',
      'topic': 'Variables and data types',
      'codeBefore':
          'using System;\nclass Program\n{\n    static void Main()\n    {\n        string name = "Sara";\n        int age = 19;\n        ',
      'blank': 'double',
      'codeAfter':
          ' percentage = 87.5;\n        bool isEnrolled = true;\n        Console.WriteLine(name);\n    }\n}',
      'solution': 'double',
      'options': ['double', 'int', 'string', 'bool'],
      'hints': 'Floating-point numbers with decimals default to double in C#.',
      'explanation': '`double` stores 64-bit floating-point numbers like 87.5.',
      'points': 100,
      'order': 106,
    },
  ];

  bool _isWorkbookChallenge(Map<String, dynamic> c) {
    final order = c['order'];
    if (order is num && order >= 106) return true;
    final match = RegExp(r'(\d+)$').firstMatch((c['id'] ?? '').toString());
    if (match != null) {
      final numId = int.tryParse(match.group(1) ?? '');
      if (numId != null && numId >= 106) return true;
    }
    return false;
  }

  List<Map<String, dynamic>> get _challenges {
    if (_trackFilter == 'workbook') {
      final filtered = _allChallenges.where(_isWorkbookChallenge).toList();
      return filtered.isNotEmpty ? filtered : _allChallenges;
    }
    return _allChallenges;
  }

  int get _workbookCount => _allChallenges.where(_isWorkbookChallenge).length;

  @override
  void initState() {
    super.initState();
    _selectedDifficulty = widget.difficulty;
    _loadChallenges();
  }

  @override
  void didUpdateWidget(covariant FlutterCompleteTheCode oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.difficulty != widget.difficulty ||
        oldWidget.technology != widget.technology) {
      _selectedDifficulty = widget.difficulty;
      _loadChallenges();
    }
  }

  @override
  void dispose() {
    _textInputCtrl.dispose();
    _inputFocusNode.dispose();
    super.dispose();
  }

  Future<void> _loadChallenges() async {
    setState(() => _isLoading = true);

    try {
      final repo = ref.read(gameRepositoryProvider);
      final techParam =
          (widget.technology.isNotEmpty && widget.technology != 'all')
              ? widget.technology
              : 'csharp';
      final apiChallenges = await repo.getChallenges(
        'complete-the-code',
        technology: techParam,
        difficulty:
            _selectedDifficulty != 'All Levels' ? _selectedDifficulty : null,
      );

      if (mounted) {
        if (apiChallenges.isNotEmpty) {
          setState(() {
            _allChallenges = apiChallenges;
            _currentIdx = 0;
            _resetQuestionState();
          });
        } else {
          final filtered = _fallbackChallenges.where((c) {
            if (_selectedDifficulty != 'All Levels') {
              return (c['difficulty'] as String).toLowerCase() ==
                  _selectedDifficulty.toLowerCase();
            }
            return true;
          }).toList();

          setState(() {
            _allChallenges =
                filtered.isNotEmpty ? filtered : _fallbackChallenges;
            _currentIdx = 0;
            _resetQuestionState();
          });
        }
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _allChallenges = _fallbackChallenges;
          _currentIdx = 0;
          _resetQuestionState();
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _resetQuestionState() {
    _textInputCtrl.clear();
    _selectedOption = null;
    _isSubmitted = false;
    _isValidating = false;
    _feedback = null;
    _showHint = false;
  }

  void _selectOption(String opt) {
    if (_isSubmitted || widget.isPaused || _isValidating) return;
    setState(() {
      _selectedOption = opt;
      _textInputCtrl.text = opt;
    });
  }

  Future<void> _submitAnswer() async {
    final submission = (_isInputModeType
            ? _textInputCtrl.text
            : (_selectedOption ?? _textInputCtrl.text))
        .trim();
    if (submission.isEmpty ||
        _isSubmitted ||
        widget.isPaused ||
        _isValidating ||
        _challenges.isEmpty) {
      return;
    }

    final challenge = _challenges[_currentIdx];
    final challengeId = challenge['id']?.toString() ?? '';
    final solution =
        (challenge['solution'] ?? challenge['blank'] ?? '').toString();

    setState(() => _isValidating = true);

    bool isMatch = false;
    String explanation = (challenge['explanation'] ?? '').toString();

    try {
      final repo = ref.read(gameRepositoryProvider);
      final verifyRes = await repo.verifyChallenge(
        'complete-the-code',
        challengeId,
        submission,
      );
      if (verifyRes['isCorrect'] is bool) {
        isMatch = verifyRes['isCorrect'] as bool;
        if (verifyRes['explanation'] != null) {
          explanation = verifyRes['explanation'].toString();
        }
      } else {
        isMatch =
            submission.toLowerCase().replaceAll(RegExp(r'\s+'), ' ') ==
                solution.toLowerCase().replaceAll(RegExp(r'\s+'), ' ');
      }
    } catch (_) {
      isMatch = submission.toLowerCase().replaceAll(RegExp(r'\s+'), ' ') ==
          solution.toLowerCase().replaceAll(RegExp(r'\s+'), ' ');
    }

    final questionPoints = (challenge['points'] is num)
        ? (challenge['points'] as num).toInt()
        : (challenge['difficulty'] == 'Advanced'
            ? 200
            : challenge['difficulty'] == 'Intermediate'
                ? 150
                : 100);
    int addedPoints = 0;
    int streakBonus = 0;

    if (isMatch) {
      final newStreak = _streak + 1;
      _streak = newStreak;
      if (newStreak > _maxStreak) _maxStreak = newStreak;
      _correctCount++;

      if (newStreak >= 3) {
        streakBonus = (newStreak * 15).clamp(0, 100);
        _earnedStreakBonus += streakBonus;
      }

      addedPoints = questionPoints + streakBonus;
      _score += addedPoints;
      widget.onScoreUpdate(_score);
    } else {
      _streak = 0;
      _incorrectCount++;
    }

    if (mounted) {
      setState(() {
        _isSubmitted = true;
        _isValidating = false;
        _feedback = {
          'isCorrect': isMatch,
          'solution': solution,
          'explanation': explanation,
          'addedPoints': addedPoints,
          'streakBonus': streakBonus,
        };
      });

      ref.read(gameRepositoryProvider).saveProgress('complete-the-code', {
        'currentIdx': _currentIdx + 1,
        'score': _score,
        'correctCount': _correctCount,
        'incorrectCount': _incorrectCount,
        'difficulty': _selectedDifficulty,
      });
    }
  }

  void _nextChallenge() {
    if (_currentIdx + 1 < _challenges.length) {
      setState(() {
        _currentIdx++;
        _resetQuestionState();
      });
    } else {
      _finishGame();
    }
  }

  void _prevChallenge() {
    if (_currentIdx > 0) {
      setState(() {
        _currentIdx--;
        _resetQuestionState();
      });
    }
  }

  void _finishGame() {
    ref.read(gameRepositoryProvider).clearProgress('complete-the-code');
    setState(() => _showResultScreen = true);

    final total = _challenges.length;
    final accuracy = total > 0 ? ((_correctCount / total) * 100).round() : 100;

    widget.onGameOver(_score, {
      'totalQuestions': total,
      'correctAnswers': _correctCount,
      'incorrectAnswers': _incorrectCount,
      'accuracy': accuracy,
      'maxStreak': _maxStreak,
      'streakBonus': _earnedStreakBonus,
      'technology': 'csharp',
    });
  }

  void _restartGame() {
    ref.read(gameRepositoryProvider).clearProgress('complete-the-code');
    setState(() {
      _currentIdx = 0;
      _score = 0;
      _streak = 0;
      _maxStreak = 0;
      _correctCount = 0;
      _incorrectCount = 0;
      _earnedStreakBonus = 0;
      _showResultScreen = false;
      _resetQuestionState();
    });
    widget.onScoreUpdate(0);
  }

  List<InlineSpan> _highlightCsharpText(String text) {
    if (text.isEmpty) return const [];
    final spans = <InlineSpan>[];
    int lastEnd = 0;
    for (final match in _tokenRegex.allMatches(text)) {
      if (match.start > lastEnd) {
        spans.add(TextSpan(text: text.substring(lastEnd, match.start)));
      }
      final token = match.group(0)!;
      Color? color;
      FontWeight? weight;
      FontStyle? style;

      if (token.startsWith('//')) {
        color = const Color(0xFF6B8F7A);
        style = FontStyle.italic;
      } else if (token.startsWith('"') && token.endsWith('"')) {
        color = const Color(0xFFE8B86D);
      } else if (RegExp(r'^\d+(?:\.\d+)?$').hasMatch(token)) {
        color = const Color(0xFFF78C6C);
      } else if (_csharpKeywords.contains(token)) {
        color = const Color(0xFFC792EA);
        weight = FontWeight.w600;
      } else if (_csharpTypes.contains(token)) {
        color = const Color(0xFF7FDBCA);
      }

      spans.add(
        TextSpan(
          text: token,
          style: TextStyle(color: color, fontWeight: weight, fontStyle: style),
        ),
      );
      lastEnd = match.end;
    }
    if (lastEnd < text.length) {
      spans.add(TextSpan(text: text.substring(lastEnd)));
    }
    return spans;
  }

  Color _difficultyColor(String difficulty) {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return const Color(0xFF10B981);
      case 'intermediate':
        return const Color(0xFFF59E0B);
      case 'advanced':
        return const Color(0xFF8B5CF6);
      default:
        return AppColors.primary;
    }
  }

  void _showJumpDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 16, 20, 10),
              child: Row(
                children: [
                  const Icon(Icons.list_alt_rounded, size: 18),
                  const SizedBox(width: 8),
                  Text(
                    'Jump to Challenge (${_challenges.length})',
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ],
              ),
            ),
            const Divider(height: 1),
            Flexible(
              child: ListView.builder(
                shrinkWrap: true,
                itemCount: _challenges.length,
                itemBuilder: (c, i) {
                  final ch = _challenges[i];
                  final isCurrent = i == _currentIdx;
                  return ListTile(
                    dense: true,
                    selected: isCurrent,
                    leading: CircleAvatar(
                      radius: 14,
                      backgroundColor: isCurrent
                          ? AppColors.primary
                          : context.mutedBgColor,
                      child: Text(
                        '${i + 1}',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w900,
                          color: isCurrent
                              ? Colors.white
                              : context.textSecondaryColor,
                        ),
                      ),
                    ),
                    title: Text(
                      (ch['title'] ?? 'Challenge ${i + 1}').toString(),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight:
                            isCurrent ? FontWeight.w900 : FontWeight.w600,
                      ),
                    ),
                    subtitle: Text(
                      '${ch['difficulty'] ?? 'Beginner'} • ${ch['topic'] ?? 'C#'}',
                      style: const TextStyle(fontSize: 11),
                    ),
                    onTap: () {
                      Navigator.pop(ctx);
                      setState(() {
                        _currentIdx = i;
                        _resetQuestionState();
                      });
                    },
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (_isLoading) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const SizedBox(
                width: 36,
                height: 36,
                child: CircularProgressIndicator(
                  strokeWidth: 3,
                  color: AppColors.primary,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'Preparing C# Interactive Studio...',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                  color: isDark ? Colors.white70 : Colors.black87,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_showResultScreen) {
      return _buildResultsScreen(context, isDark);
    }

    if (_challenges.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.code_off_rounded, size: 42, color: Colors.grey),
              const SizedBox(height: 12),
              const Text(
                'No Challenges Found',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 12),
              FilledButton(
                onPressed: _loadChallenges,
                child: const Text('Reload Challenges'),
              ),
            ],
          ),
        ),
      );
    }

    final challenge = _challenges[_currentIdx];
    final before = (challenge['codeBefore'] ?? '').toString();
    final after = (challenge['codeAfter'] ?? '').toString();
    final description = (challenge['description'] ?? '').toString();
    final topic = (challenge['topic'] ?? '').toString();
    final difficulty =
        (challenge['difficulty'] ?? _selectedDifficulty).toString();
    final solution =
        (challenge['solution'] ?? challenge['blank'] ?? '').toString();
    final options = (challenge['options'] is List)
        ? (challenge['options'] as List).map((e) => e.toString()).toList()
        : <String>[];
    final currentToken = (_isInputModeType
            ? _textInputCtrl.text
            : (_selectedOption ?? _textInputCtrl.text))
        .trim();
    final total = _challenges.length;
    final progressPct = ((_currentIdx + 1) / total).clamp(0.0, 1.0);
    final challengePoints = (challenge['points'] is num)
        ? (challenge['points'] as num).toInt()
        : (difficulty == 'Advanced'
            ? 200
            : difficulty == 'Intermediate'
                ? 150
                : 100);
    final isWorkbook = _isWorkbookChallenge(challenge);
    final diffColor = _difficultyColor(difficulty);

    final beforeLines = before.split('\n');
    final afterLines = after.split('\n');
    final totalLines = beforeLines.length + afterLines.length - 1;
    final hasLongOptions = options.any((o) => o.length > 12);

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 2.0, vertical: 6.0),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 720),
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: context.cardBgColor,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: context.borderColor),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // 1. Mission Header
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: const Color(0xFF9B4993).withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: const Color(0xFF9B4993).withValues(alpha: 0.25),
                        ),
                      ),
                      child: const Center(
                        child: Text(
                          'C#',
                          style: TextStyle(
                            color: Color(0xFF9B4993),
                            fontSize: 15,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Wrap(
                            spacing: 6,
                            runSpacing: 4,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: context.brandAccentColor
                                      .withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  '#${(_currentIdx + 1).toString().padLeft(2, '0')}',
                                  style: TextStyle(
                                    fontFamily: 'monospace',
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    color: context.brandAccentColor,
                                  ),
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 7,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: diffColor.withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(
                                    color: diffColor.withValues(alpha: 0.3),
                                  ),
                                ),
                                child: Text(
                                  difficulty,
                                  style: TextStyle(
                                    fontSize: 9.5,
                                    fontWeight: FontWeight.w800,
                                    color: diffColor,
                                  ),
                                ),
                              ),
                              if (isWorkbook)
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 7,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: Colors.amber.withValues(alpha: 0.14),
                                    borderRadius: BorderRadius.circular(10),
                                    border: Border.all(
                                      color: Colors.amber.withValues(alpha: 0.3),
                                    ),
                                  ),
                                  child: const Text(
                                    'Workbook',
                                    style: TextStyle(
                                      fontSize: 9.5,
                                      fontWeight: FontWeight.w800,
                                      color: Colors.amber,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          const SizedBox(height: 5),
                          Text(
                            (challenge['title'] ?? 'Challenge ${_currentIdx + 1}')
                                .toString(),
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w900,
                              height: 1.2,
                            ),
                          ),
                          if (description.isNotEmpty) ...[
                            const SizedBox(height: 3),
                            Text(
                              description,
                              style: TextStyle(
                                fontSize: 12,
                                height: 1.35,
                                color: context.textSecondaryColor,
                              ),
                            ),
                          ],
                          if (topic.isNotEmpty) ...[
                            const SizedBox(height: 4),
                            Text(
                              'Topic: $topic',
                              style: TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                                color: context.textMutedColor,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.gameScore.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: AppColors.gameScore.withValues(alpha: 0.28),
                            ),
                          ),
                          child: Text(
                            '+$challengePoints pts',
                            style: const TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w900,
                              color: AppColors.gameScore,
                            ),
                          ),
                        ),
                        if (_streak >= 2) ...[
                          const SizedBox(height: 4),
                          Text(
                            '$_streak Streak 🔥',
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: Colors.amber,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ],
                ),

                const SizedBox(height: 12),
                Divider(height: 1, color: context.borderColor),
                const SizedBox(height: 10),

                // 2. Track Switcher + Progress & Navigation Strip
                if (_workbookCount > 0) ...[
                  Row(
                    children: [
                      _trackPill(
                        context: context,
                        label: 'All (${_allChallenges.length})',
                        selected: _trackFilter == 'all',
                        onTap: () {
                          if (_trackFilter != 'all') {
                            setState(() {
                              _trackFilter = 'all';
                              _currentIdx = 0;
                              _resetQuestionState();
                            });
                          }
                        },
                      ),
                      const SizedBox(width: 6),
                      _trackPill(
                        context: context,
                        label: 'Workbook ($_workbookCount)',
                        selected: _trackFilter == 'workbook',
                        onTap: () {
                          if (_trackFilter != 'workbook') {
                            setState(() {
                              _trackFilter = 'workbook';
                              _currentIdx = 0;
                              _resetQuestionState();
                            });
                          }
                        },
                      ),
                      const Spacer(),
                      InkWell(
                        onTap: () => _showJumpDialog(context),
                        borderRadius: BorderRadius.circular(8),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: context.mutedBgColor,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: context.borderColor),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.list_rounded, size: 13),
                              const SizedBox(width: 4),
                              Text(
                                '${_currentIdx + 1}/$total',
                                style: const TextStyle(
                                  fontFamily: 'monospace',
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                ],

                Row(
                  children: [
                    IconButton(
                      onPressed: _currentIdx > 0 ? _prevChallenge : null,
                      icon: const Icon(Icons.chevron_left_rounded, size: 20),
                      visualDensity: VisualDensity.compact,
                      padding: EdgeInsets.zero,
                      constraints: const BoxConstraints(
                        minWidth: 28,
                        minHeight: 28,
                      ),
                      tooltip: 'Previous',
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(6),
                        child: LinearProgressIndicator(
                          value: progressPct,
                          minHeight: 7,
                          backgroundColor: context.mutedBgColor,
                          valueColor: AlwaysStoppedAnimation<Color>(
                            isDark
                                ? AppColors.darkPrimaryAccent
                                : AppColors.primary,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 4),
                    IconButton(
                      onPressed: _nextChallenge,
                      icon: const Icon(Icons.chevron_right_rounded, size: 20),
                      visualDensity: VisualDensity.compact,
                      padding: EdgeInsets.zero,
                      constraints: const BoxConstraints(
                        minWidth: 28,
                        minHeight: 28,
                      ),
                      tooltip: 'Next',
                    ),
                    if (_workbookCount == 0)
                      Padding(
                        padding: const EdgeInsets.only(left: 4),
                        child: Text(
                          '${_currentIdx + 1}/$total',
                          style: TextStyle(
                            fontFamily: 'monospace',
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            color: context.textSecondaryColor,
                          ),
                        ),
                      ),
                  ],
                ),

                const SizedBox(height: 10),

                // 3. IDE Code Editor with Line Numbers & C# Syntax Highlighting
                Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFF0E1512),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: const Color(0xFF23322B)),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.22),
                        blurRadius: 12,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Editor Chrome Header
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 8,
                        ),
                        decoration: const BoxDecoration(
                          color: Color(0xFF090E0C),
                          borderRadius: BorderRadius.vertical(
                            top: Radius.circular(18),
                          ),
                          border: Border(
                            bottom: BorderSide(color: Color(0xFF1C2822)),
                          ),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.circle, size: 9, color: Color(0xFFEF4444)),
                            const SizedBox(width: 5),
                            const Icon(Icons.circle, size: 9, color: Color(0xFFF59E0B)),
                            const SizedBox(width: 5),
                            const Icon(Icons.circle, size: 9, color: Color(0xFF10B981)),
                            const SizedBox(width: 10),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 3,
                              ),
                              decoration: BoxDecoration(
                                color: const Color(0xFF14201B),
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(color: const Color(0xFF22332B)),
                              ),
                              child: const Text(
                                'Program.cs',
                                style: TextStyle(
                                  color: Color(0xFF9BB5A7),
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                            const Spacer(),
                            Container(
                              padding: const EdgeInsets.all(2),
                              decoration: BoxDecoration(
                                color: const Color(0xFF14201B),
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: const Color(0xFF22332B)),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  _editorModeTab(
                                    label: 'Choices',
                                    icon: Icons.list_rounded,
                                    active: !_isInputModeType,
                                    onTap: () =>
                                        setState(() => _isInputModeType = false),
                                  ),
                                  _editorModeTab(
                                    label: 'Type In',
                                    icon: Icons.keyboard_rounded,
                                    active: _isInputModeType,
                                    onTap: () {
                                      setState(() => _isInputModeType = true);
                                      Future.delayed(
                                        const Duration(milliseconds: 100),
                                        () => _inputFocusNode.requestFocus(),
                                      );
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),

                      // Line-numbered Code Body
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        child: SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: List.generate(totalLines, (lineIdx) {
                              final blankLineIdx = beforeLines.length - 1;
                              final isBlankLine = lineIdx == blankLineIdx;
                              final lineNumber = lineIdx + 1;

                              return Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 1.5,
                                ),
                                decoration: BoxDecoration(
                                  color: isBlankLine
                                      ? const Color(0xFF10B981)
                                          .withValues(alpha: 0.08)
                                      : Colors.transparent,
                                  border: Border(
                                    left: BorderSide(
                                      color: isBlankLine
                                          ? const Color(0xFF34D399)
                                          : Colors.transparent,
                                      width: 2.5,
                                    ),
                                  ),
                                ),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.center,
                                  children: [
                                    SizedBox(
                                      width: 22,
                                      child: Text(
                                        '$lineNumber',
                                        textAlign: TextAlign.right,
                                        style: const TextStyle(
                                          fontFamily: 'monospace',
                                          fontSize: 11,
                                          color: Color(0xFF4C6659),
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 10),
                                    if (!isBlankLine)
                                      Text.rich(
                                        TextSpan(
                                          style: const TextStyle(
                                            fontFamily: 'monospace',
                                            fontSize: 13,
                                            color: Color(0xFFDCE7E1),
                                            height: 1.45,
                                          ),
                                          children: _highlightCsharpText(
                                            lineIdx < blankLineIdx
                                                ? beforeLines[lineIdx]
                                                : afterLines[
                                                    lineIdx - blankLineIdx],
                                          ),
                                        ),
                                      )
                                    else
                                      Text.rich(
                                        TextSpan(
                                          style: const TextStyle(
                                            fontFamily: 'monospace',
                                            fontSize: 13,
                                            color: Color(0xFFDCE7E1),
                                            height: 1.45,
                                          ),
                                          children: [
                                            ..._highlightCsharpText(
                                              beforeLines[blankLineIdx],
                                            ),
                                            WidgetSpan(
                                              alignment:
                                                  PlaceholderAlignment.middle,
                                              child: InkWell(
                                                onTap: () {
                                                  if (!_isSubmitted &&
                                                      !_isInputModeType) {
                                                    setState(() =>
                                                        _isInputModeType =
                                                            true);
                                                    _inputFocusNode
                                                        .requestFocus();
                                                  }
                                                },
                                                borderRadius:
                                                    BorderRadius.circular(6),
                                                child: Container(
                                                  padding: const EdgeInsets
                                                      .symmetric(
                                                    horizontal: 8,
                                                    vertical: 2,
                                                  ),
                                                  margin: const EdgeInsets
                                                      .symmetric(horizontal: 2),
                                                  decoration: BoxDecoration(
                                                    color: _isSubmitted
                                                        ? (_feedback?[
                                                                    'isCorrect'] ==
                                                                true
                                                            ? const Color(
                                                                    0xFF10B981)
                                                                .withValues(
                                                                    alpha: 0.25)
                                                            : const Color(
                                                                    0xFFEF4444)
                                                                .withValues(
                                                                    alpha: 0.25))
                                                        : (currentToken
                                                                .isNotEmpty
                                                            ? const Color(
                                                                    0xFF8B5CF6)
                                                                .withValues(
                                                                    alpha: 0.3)
                                                            : const Color(
                                                                    0xFF10B981)
                                                                .withValues(
                                                                    alpha: 0.14)),
                                                    borderRadius:
                                                        BorderRadius.circular(6),
                                                    border: Border.all(
                                                      color: _isSubmitted
                                                          ? (_feedback?[
                                                                      'isCorrect'] ==
                                                                  true
                                                              ? const Color(
                                                                  0xFF34D399)
                                                              : const Color(
                                                                  0xFFF87171))
                                                          : (currentToken
                                                                  .isNotEmpty
                                                              ? const Color(
                                                                  0xFFA78BFA)
                                                              : const Color(
                                                                  0xFF34D399)),
                                                      width: 1.4,
                                                    ),
                                                  ),
                                                  child: Text(
                                                    currentToken.isNotEmpty
                                                        ? currentToken
                                                        : ' _____ ',
                                                    style: TextStyle(
                                                      fontFamily: 'monospace',
                                                      fontWeight:
                                                          FontWeight.bold,
                                                      fontSize: 13,
                                                      color: _isSubmitted
                                                          ? (_feedback?[
                                                                      'isCorrect'] ==
                                                                  true
                                                              ? const Color(
                                                                  0xFF34D399)
                                                              : const Color(
                                                                  0xFFF87171))
                                                          : (currentToken
                                                                  .isNotEmpty
                                                              ? const Color(
                                                                  0xFFEDE9FE)
                                                              : const Color(
                                                                  0xFF6EE7B7)),
                                                      decoration: (_isSubmitted &&
                                                              _feedback?[
                                                                      'isCorrect'] ==
                                                                  false)
                                                          ? TextDecoration
                                                              .lineThrough
                                                          : null,
                                                    ),
                                                  ),
                                                ),
                                              ),
                                            ),
                                            if (_isSubmitted &&
                                                _feedback?['isCorrect'] ==
                                                    false)
                                              WidgetSpan(
                                                alignment:
                                                    PlaceholderAlignment.middle,
                                                child: Container(
                                                  padding: const EdgeInsets
                                                      .symmetric(
                                                    horizontal: 8,
                                                    vertical: 2,
                                                  ),
                                                  margin: const EdgeInsets.only(
                                                    left: 4,
                                                  ),
                                                  decoration: BoxDecoration(
                                                    color: const Color(
                                                            0xFF10B981)
                                                        .withValues(alpha: 0.2),
                                                    borderRadius:
                                                        BorderRadius.circular(6),
                                                    border: Border.all(
                                                      color: const Color(
                                                          0xFF34D399),
                                                    ),
                                                  ),
                                                  child: Text(
                                                    solution,
                                                    style: const TextStyle(
                                                      fontFamily: 'monospace',
                                                      fontWeight:
                                                          FontWeight.bold,
                                                      fontSize: 13,
                                                      color: Color(0xFF34D399),
                                                    ),
                                                  ),
                                                ),
                                              ),
                                            ..._highlightCsharpText(
                                              afterLines[0],
                                            ),
                                          ],
                                        ),
                                      ),
                                  ],
                                ),
                              );
                            }),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 14),

                // 4. Answer Input Deck
                if (!_isInputModeType && options.isNotEmpty)
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'SELECT THE MISSING C# TOKEN',
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.6,
                          color: context.textSecondaryColor,
                        ),
                      ),
                      const SizedBox(height: 8),
                      if (hasLongOptions)
                        Column(
                          children: List.generate(options.length, (i) {
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 8.0),
                              child: _buildOptionTile(
                                context,
                                idx: i,
                                opt: options[i],
                                solution: solution,
                              ),
                            );
                          }),
                        )
                      else
                        GridView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          gridDelegate:
                              const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            childAspectRatio: 3.1,
                            crossAxisSpacing: 8,
                            mainAxisSpacing: 8,
                          ),
                          itemCount: options.length,
                          itemBuilder: (ctx, i) => _buildOptionTile(
                            context,
                            idx: i,
                            opt: options[i],
                            solution: solution,
                          ),
                        ),
                    ],
                  )
                else if (_isInputModeType)
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'TYPE THE MISSING C# TOKEN',
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.6,
                          color: context.textSecondaryColor,
                        ),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _textInputCtrl,
                        focusNode: _inputFocusNode,
                        enabled: !_isSubmitted && !_isValidating,
                        onChanged: (_) => setState(() {}),
                        style: const TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 13.5,
                        ),
                        decoration: InputDecoration(
                          prefixText: '>_ ',
                          prefixStyle: TextStyle(
                            fontFamily: 'monospace',
                            fontWeight: FontWeight.w900,
                            color: context.brandAccentColor,
                          ),
                          hintText: 'e.g. string, Console, >=, <',
                          filled: true,
                          fillColor: context.mutedBgColor,
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 12,
                          ),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: context.borderColor),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: context.borderColor),
                          ),
                          focusedBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(
                              color: context.brandAccentColor,
                              width: 1.5,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),

                const SizedBox(height: 14),

                // 5. Feedback Banner
                if (_isSubmitted && _feedback != null)
                  Container(
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(
                      color: _feedback!['isCorrect'] == true
                          ? const Color(0xFF10B981).withValues(alpha: 0.12)
                          : const Color(0xFFEF4444).withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: _feedback!['isCorrect'] == true
                            ? const Color(0xFF10B981).withValues(alpha: 0.35)
                            : const Color(0xFFEF4444).withValues(alpha: 0.35),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(
                              _feedback!['isCorrect'] == true
                                  ? Icons.check_circle_rounded
                                  : Icons.error_rounded,
                              size: 18,
                              color: _feedback!['isCorrect'] == true
                                  ? const Color(0xFF10B981)
                                  : const Color(0xFFEF4444),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _feedback!['isCorrect'] == true
                                    ? 'Correct! +${_feedback!['addedPoints']} pts'
                                    : 'Incorrect — Expected: $solution',
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w800,
                                  color: _feedback!['isCorrect'] == true
                                      ? const Color(0xFF10B981)
                                      : const Color(0xFFEF4444),
                                ),
                              ),
                            ),
                          ],
                        ),
                        if (_feedback!['explanation'].toString().isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(
                            _feedback!['explanation'].toString(),
                            style: TextStyle(
                              fontSize: 11.5,
                              height: 1.4,
                              color: isDark ? Colors.white70 : Colors.black87,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),

                // 6. Action Row: Hint & Check / Next
                Divider(height: 1, color: context.borderColor),
                const SizedBox(height: 10),
                Row(
                  children: [
                    if (challenge['hints'] != null &&
                        challenge['hints'].toString().isNotEmpty)
                      OutlinedButton.icon(
                        onPressed: () =>
                            setState(() => _showHint = !_showHint),
                        style: OutlinedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 8,
                          ),
                          side: BorderSide(
                            color: _showHint
                                ? Colors.amber
                                : context.borderColor,
                          ),
                          backgroundColor: _showHint
                              ? Colors.amber.withValues(alpha: 0.12)
                              : context.mutedBgColor,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                        icon: const Icon(
                          Icons.lightbulb_outline_rounded,
                          size: 15,
                          color: Colors.amber,
                        ),
                        label: Text(
                          _showHint ? 'Hide Hint' : 'Hint',
                          style: TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w800,
                            color: _showHint
                                ? Colors.amber
                                : context.textPrimaryColor,
                          ),
                        ),
                      ),
                    const Spacer(),
                    if (!_isSubmitted)
                      FilledButton.icon(
                        onPressed: currentToken.isNotEmpty && !_isValidating
                            ? _submitAnswer
                            : null,
                        style: FilledButton.styleFrom(
                          backgroundColor: isDark
                              ? AppColors.darkPrimaryAccent
                              : AppColors.primary,
                          foregroundColor:
                              isDark ? const Color(0xFF0A0E0C) : Colors.white,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 20,
                            vertical: 12,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                        icon: _isValidating
                            ? const SizedBox(
                                width: 14,
                                height: 14,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(Icons.check_rounded, size: 16),
                        label: const Text(
                          'Check Answer',
                          style: TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 12.5,
                          ),
                        ),
                      )
                    else
                      FilledButton.icon(
                        onPressed: _nextChallenge,
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF10B981),
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 20,
                            vertical: 12,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                        icon: const Icon(Icons.arrow_forward_rounded, size: 16),
                        label: Text(
                          _currentIdx + 1 < _challenges.length
                              ? 'Next Challenge'
                              : 'View Results',
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 12.5,
                          ),
                        ),
                      ),
                  ],
                ),

                if (_showHint && challenge['hints'] != null)
                  Container(
                    margin: const EdgeInsets.only(top: 10),
                    padding: const EdgeInsets.all(11),
                    decoration: BoxDecoration(
                      color: Colors.amber.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: Colors.amber.withValues(alpha: 0.3),
                      ),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(
                          Icons.lightbulb_rounded,
                          size: 16,
                          color: Colors.amber,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            challenge['hints'].toString(),
                            style: TextStyle(
                              fontSize: 11.5,
                              height: 1.4,
                              color: isDark
                                  ? Colors.amber.shade200
                                  : Colors.amber.shade900,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _trackPill({
    required BuildContext context,
    required String label,
    required bool selected,
    required VoidCallback onTap,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: selected
              ? (isDark ? AppColors.darkPrimaryAccent : AppColors.primary)
              : context.mutedBgColor,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: selected
                ? (isDark ? AppColors.darkPrimaryAccent : AppColors.primary)
                : context.borderColor,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: selected
                ? (isDark ? const Color(0xFF0A0E0C) : Colors.white)
                : context.textSecondaryColor,
          ),
        ),
      ),
    );
  }

  Widget _editorModeTab({
    required String label,
    required IconData icon,
    required bool active,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        decoration: BoxDecoration(
          color: active ? const Color(0xFF10B981) : Colors.transparent,
          borderRadius: BorderRadius.circular(6),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 12,
              color: active ? const Color(0xFF090E0C) : const Color(0xFF8EA89A),
            ),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(
                color:
                    active ? const Color(0xFF090E0C) : const Color(0xFF8EA89A),
                fontSize: 10.5,
                fontWeight: FontWeight.w800,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOptionTile(
    BuildContext context, {
    required int idx,
    required String opt,
    required String solution,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isSelected = _selectedOption == opt;
    final isOptCorrect = _isSubmitted && opt == solution;
    final isOptWrong =
        _isSubmitted && isSelected && _feedback?['isCorrect'] == false;

    final Color bgColor = isOptCorrect
        ? const Color(0xFF10B981).withValues(alpha: 0.16)
        : isOptWrong
            ? const Color(0xFFEF4444).withValues(alpha: 0.16)
            : isSelected
                ? (isDark ? AppColors.darkPrimaryAccent : AppColors.primary)
                : context.mutedBgColor;

    final Color borderColor = isOptCorrect
        ? const Color(0xFF10B981)
        : isOptWrong
            ? const Color(0xFFEF4444)
            : isSelected
                ? (isDark ? AppColors.darkPrimaryAccent : AppColors.primary)
                : context.borderColor;

    final Color textColor = isOptCorrect
        ? const Color(0xFF10B981)
        : isOptWrong
            ? const Color(0xFFEF4444)
            : isSelected
                ? (isDark ? const Color(0xFF0A0E0C) : Colors.white)
                : context.textPrimaryColor;

    return InkWell(
      onTap: () => _selectOption(opt),
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: borderColor,
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 22,
              height: 22,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: isSelected && !isOptCorrect && !isOptWrong
                    ? (isDark
                        ? Colors.black.withValues(alpha: 0.15)
                        : Colors.white.withValues(alpha: 0.2))
                    : context.cardBgColor,
                borderRadius: BorderRadius.circular(6),
                border: Border.all(
                  color: isSelected && !isOptCorrect && !isOptWrong
                      ? Colors.transparent
                      : context.borderColor,
                ),
              ),
              child: Text(
                '${idx + 1}',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w900,
                  color: isSelected && !isOptCorrect && !isOptWrong
                      ? textColor
                      : context.textSecondaryColor,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                opt,
                style: TextStyle(
                  fontFamily: 'monospace',
                  fontWeight: FontWeight.w800,
                  fontSize: 12.5,
                  color: textColor,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            if (isOptCorrect)
              const Icon(
                Icons.check_circle_rounded,
                size: 16,
                color: Color(0xFF10B981),
              )
            else if (isOptWrong)
              const Icon(
                Icons.cancel_rounded,
                size: 16,
                color: Color(0xFFEF4444),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildResultsScreen(BuildContext context, bool isDark) {
    final total = _challenges.length;
    final pct = total > 0 ? ((_correctCount / total) * 100).round() : 100;

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 520),
        child: Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: context.cardBgColor,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: context.borderColor),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppColors.primary, Color(0xFF10B981)],
                  ),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Icon(
                  Icons.emoji_events_rounded,
                  size: 36,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 14),
              const Text(
                'Session Completed!',
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 4),
              Text(
                'C# Complete the Code ($pct% Accuracy)',
                style: TextStyle(
                  fontSize: 12,
                  color: isDark ? Colors.white60 : Colors.black54,
                ),
              ),
              const SizedBox(height: 18),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _statTile('Score', '$_score pts', AppColors.gameScore),
                  _statTile(
                    'Solved',
                    '$_correctCount / $total',
                    const Color(0xFF10B981),
                  ),
                  _statTile('Streak', '$_maxStreak 🔥', Colors.amber),
                ],
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _restartGame,
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: const Text('Play Again'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: FilledButton(
                      onPressed: () => Navigator.of(context).pop(),
                      style: FilledButton.styleFrom(
                        backgroundColor: isDark
                            ? AppColors.darkPrimaryAccent
                            : AppColors.primary,
                        foregroundColor:
                            isDark ? const Color(0xFF0A0E0C) : Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: const Text('All C# Games'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _statTile(String label, String value, Color color) {
    return Column(
      children: [
        Text(
          value,
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w900,
            color: color,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          label,
          style: const TextStyle(
            fontSize: 10,
            color: Colors.grey,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }
}
