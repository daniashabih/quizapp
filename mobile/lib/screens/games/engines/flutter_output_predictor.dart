import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../providers/game_provider.dart';
import '../widgets/unified_game_widgets.dart';

class FlutterOutputPredictor extends ConsumerStatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;
  final String gameSlug;

  const FlutterOutputPredictor({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
    this.gameSlug = 'output-predictor',
  });

  @override
  ConsumerState<FlutterOutputPredictor> createState() =>
      _FlutterOutputPredictorState();
}

class _FlutterOutputPredictorState
    extends ConsumerState<FlutterOutputPredictor> {
  static const List<Map<String, dynamic>> _outputFallbacks = [
    {
      'id': 'op_js_1',
      'technology': 'javascript',
      'difficulty': 'Beginner',
      'title': 'Microtask vs Macrotask Execution Order',
      'description': 'Predict the exact console log sequence produced by Event Loop scheduling.',
      'code':
          'console.log("1");\nsetTimeout(() => console.log("2"), 0);\nPromise.resolve().then(() => console.log("3"));\nconsole.log("4");',
      'options': ['1, 2, 3, 4', '1, 4, 3, 2', '1, 3, 4, 2', '1, 4, 2, 3'],
      'answer': '1, 4, 3, 2',
      'hints': 'Promise callbacks run in the microtask queue before setTimeout macrotasks.',
      'explanation':
          'Synchronous logs ("1", "4") run first, then microtasks ("3"), followed by timer macrotasks ("2").',
    },
    {
      'id': 'op_py_1',
      'technology': 'python',
      'difficulty': 'Intermediate',
      'title': 'List Slice Mutability Aliasing',
      'description': 'Trace list references after slicing and modifying elements.',
      'code':
          'nums = [2, 4, 6, 8]\ncopy = nums[1:3]\ncopy[0] = 99\nprint(nums[1], copy)',
      'options': ['4 [99, 6]', '99 [99, 6]', '4 [4, 6]', '99 [99, 8]'],
      'answer': '4 [99, 6]',
      'hints': 'Slicing a Python list creates a shallow copy rather than an alias.',
      'explanation': 'nums[1:3] creates a new list [4, 6]. Updating copy[0] does not mutate nums.',
    },
    {
      'id': 'op_js_2',
      'technology': 'javascript',
      'difficulty': 'Advanced',
      'title': 'Closures Inside Var Loops',
      'description': 'Determine what value is captured by setTimeout callbacks.',
      'code':
          'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 10);\n}',
      'options': ['0, 1, 2', '3, 3, 3', '0, 1, 3', 'undefined'],
      'answer': '3, 3, 3',
      'hints': 'var is function-scoped rather than block-scoped.',
      'explanation': 'By the time the timers execute, the shared var binding i has reached 3.',
    },
  ];

  static const List<Map<String, dynamic>> _logicFallbacks = [
    {
      'id': 'lb_1',
      'technology': 'programming-logic',
      'difficulty': 'Beginner',
      'title': 'Boolean Short-Circuit Gate',
      'description': 'Trace inputs A = true and B = false through the logic pipeline.',
      'steps': ['INPUT: A=true, B=false', 'GATE 1: A && !B', 'GATE 2: (Gate1) || false'],
      'code': 'const gate1 = A && !B;\nconst gate2 = gate1 || false;\nreturn gate2;',
      'options': ['true', 'false', 'null', 'throws TypeError'],
      'answer': 'true',
      'hints': 'Negate B before evaluating logical AND.',
      'explanation': 'Since B is false, !B is true, making A && !B evaluate to true.',
    },
    {
      'id': 'lb_2',
      'technology': 'dsa',
      'difficulty': 'Intermediate',
      'title': 'Stack LIFO Transform Sequence',
      'description': 'Determine the remaining stack state after sequential operations.',
      'steps': ['PUSH(10)', 'PUSH(25)', 'POP()', 'PUSH(40)', 'PEEK()'],
      'code': 'stack.push(10);\nstack.push(25);\nstack.pop();\nstack.push(40);\nreturn stack.peek();',
      'options': ['10', '25', '40', 'Empty'],
      'answer': '40',
      'hints': 'POP removes the top item (25) before 40 is pushed.',
      'explanation': 'After pushing 40 on top of 10, the top element returned by PEEK() is 40.',
    },
    {
      'id': 'lb_3',
      'technology': 'programming-logic',
      'difficulty': 'Advanced',
      'title': 'XOR Swap State Trace',
      'description': 'Trace bit-level XOR assignments starting with x = 5, y = 9.',
      'steps': ['INIT: x=5, y=9', 'STEP 1: x = x ^ y', 'STEP 2: y = x ^ y', 'STEP 3: x = x ^ y'],
      'code': r'let x = 5, y = 9;\nx = x ^ y;\ny = x ^ y;\nx = x ^ y;\nreturn `${x},${y}`;',
      'options': ['5,9', '9,5', '4,12', '0,9'],
      'answer': '9,5',
      'hints': 'XOR is its own inverse: (a ^ b) ^ b == a.',
      'explanation': 'Triple XOR assignment swaps x and y cleanly in place, yielding 9,5.',
    },
  ];

  static const Map<String, List<Map<String, dynamic>>> _csharpFallbacks = {
    'csharp-oop-challenge': [
      {
        'id': 'cs_oop_1',
        'technology': 'csharp',
        'difficulty': 'Intermediate',
        'title': 'Virtual Method Override Dispatch',
        'description': 'Predict polymorphic method resolution at runtime.',
        'code':
            'class Base { public virtual string Speak() => "Base"; }\nclass Sub : Base { public override string Speak() => "Sub"; }\nBase b = new Sub();\nConsole.Write(b.Speak());',
        'options': ['Base', 'Sub', 'Compile Error', 'BaseSub'],
        'answer': 'Sub',
        'hints': 'C# dispatches virtual/override methods based on runtime instance type.',
        'explanation': 'Because Speak() is virtual and overridden in Sub, runtime dispatch invokes Sub.Speak().',
      },
    ],
    'csharp-collections-challenge': [
      {
        'id': 'cs_col_1',
        'technology': 'csharp',
        'difficulty': 'Beginner',
        'title': 'HashSet Duplicate Suppression',
        'description': 'Determine the resulting count after adding duplicate items.',
        'code':
            'var set = new HashSet<string> { "C#", "Dart", "C#" };\nset.Add("SQL");\nConsole.Write(set.Count);',
        'options': ['2', '3', '4', 'Throws ArgumentException'],
        'answer': '3',
        'hints': 'HashSet<T> ignores duplicate elements silently.',
        'explanation': 'Duplicate "C#" is ignored cleanly, leaving "C#", "Dart", and "SQL" (Count = 3).',
      },
    ],
    'csharp-linq-challenge': [
      {
        'id': 'cs_linq_1',
        'technology': 'csharp',
        'difficulty': 'Advanced',
        'title': 'LINQ Deferred Execution',
        'description': 'Trace when a LINQ Where query actually executes.',
        'code':
            'var list = new List<int> { 1, 2 };\nvar query = list.Where(x => x > 1);\nlist.Add(5);\nConsole.Write(query.Count());',
        'options': ['1', '2', '3', '0'],
        'answer': '2',
        'hints': 'LINQ queries capture the collection reference until enumerated.',
        'explanation': 'Where uses deferred execution. When Count() evaluates, 2 and 5 match (count = 2).',
      },
    ],
    'csharp-exception-handling': [
      {
        'id': 'cs_exc_1',
        'technology': 'csharp',
        'difficulty': 'Intermediate',
        'title': 'Catch & Finally Execution Flow',
        'description': 'Predict the printed output when an InvalidOperationException is thrown.',
        'code':
            'try {\n  throw new InvalidOperationException();\n} catch (InvalidOperationException) {\n  Console.Write("A");\n} finally {\n  Console.Write("B");\n}',
        'options': ['A', 'B', 'AB', 'Unhandled crash'],
        'answer': 'AB',
        'hints': 'finally always executes after catch handles an exception.',
        'explanation': 'The matching catch prints "A", and finally always executes afterwards printing "B".',
      },
    ],
    'csharp-quiz-challenge': [
      {
        'id': 'cs_quiz_1',
        'technology': 'csharp',
        'difficulty': 'Beginner',
        'title': 'Record Reference Value Equality',
        'description': 'Evaluate equality behavior of C# positional record types.',
        'code':
            'public record User(string Name);\nvar a = new User("Sam");\nvar b = new User("Sam");\nConsole.Write(a == b);',
        'options': ['True', 'False', 'Compile Error', 'Null'],
        'answer': 'True',
        'hints': 'C# records override equality to compare property values.',
        'explanation': 'Records provide value-based equality, so two User instances with "Sam" compare True.',
      },
    ],
  };

  bool _isLoading = true;
  bool _isValidating = false;
  List<Map<String, dynamic>> _challenges = [];
  int _idx = 0;
  String? _selectedOption;
  bool _submitted = false;
  bool _isCorrect = false;
  int _score = 0;
  int _correctCount = 0;
  int _streak = 0;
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
            widget.gameSlug,
            technology: widget.technology != 'all' ? widget.technology : null,
            difficulty: widget.difficulty != 'All Levels' ? widget.difficulty : null,
          );
    } catch (_) {}

    if (fetched.isEmpty) {
      List<Map<String, dynamic>> rawPool;
      if (widget.gameSlug == 'logic-builder') {
        rawPool = _logicFallbacks;
      } else if (_csharpFallbacks.containsKey(widget.gameSlug)) {
        rawPool = _csharpFallbacks[widget.gameSlug]!;
      } else {
        rawPool = widget.technology == 'csharp'
            ? _csharpFallbacks.values.expand((e) => e).toList()
            : _outputFallbacks;
      }

      final filtered = rawPool.where((c) {
        final lang = (c['technology'] ?? 'javascript').toString().toLowerCase();
        final diff = (c['difficulty'] ?? 'Beginner').toString().toLowerCase();
        final techOk = widget.technology == 'all' || lang == widget.technology.toLowerCase();
        final diffOk = widget.difficulty == 'All Levels' || diff == widget.difficulty.toLowerCase();
        return techOk && diffOk;
      }).toList();
      fetched = filtered.isNotEmpty ? filtered : rawPool;
    }

    if (!mounted) return;
    setState(() {
      _challenges = fetched;
      _idx = 0;
      _selectedOption = null;
      _submitted = false;
      _isCorrect = false;
      _isLoading = false;
    });
  }

  Future<void> _checkAnswer() async {
    if (_selectedOption == null || _submitted || _isValidating || widget.isPaused) return;
    final challenge = _challenges[_idx];
    final id = (challenge['id'] ?? challenge['_id'] ?? '').toString();
    final expected = (challenge['answer'] ?? challenge['solution'] ?? '').toString();

    setState(() => _isValidating = true);
    bool correct = _selectedOption!.trim() == expected.trim();
    String? explanation = challenge['explanation']?.toString();
    int earned = (challenge['points'] is num) ? (challenge['points'] as num).toInt() : 150;

    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            widget.gameSlug,
            id,
            _selectedOption,
          );
      if (res['success'] == true) {
        correct = res['isCorrect'] == true;
        if (res['explanation'] != null) explanation = res['explanation'].toString();
        if (res['points'] is num && (res['points'] as num).toInt() > 0) {
          earned = (res['points'] as num).toInt();
        }
      }
    } catch (_) {}

    if (!mounted) return;
    setState(() {
      _isValidating = false;
      _submitted = true;
      _isCorrect = correct;
      _verifiedExplanation = explanation;
      if (correct) {
        _score += earned;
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
        _selectedOption = null;
        _submitted = false;
        _isCorrect = false;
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

  String _titleForSlug(String slug) {
    if (slug == 'logic-builder') return 'Logic Builder';
    if (slug == 'csharp-oop-challenge') return 'C# OOP Challenge';
    if (slug == 'csharp-collections-challenge') return 'C# Collections';
    if (slug == 'csharp-linq-challenge') return 'C# LINQ Challenge';
    if (slug == 'csharp-exception-handling') return 'C# Exceptions';
    if (slug == 'csharp-quiz-challenge') return 'C# Quiz Challenge';
    return 'Output Predictor';
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final gameTitle = _titleForSlug(widget.gameSlug);
    final isLogic = widget.gameSlug == 'logic-builder';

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
            Text('Loading execution challenges...', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          ],
        ),
      );
    }

    if (_challenges.isEmpty) {
      return const Center(child: Text('No challenges found.'));
    }

    final challenge = _challenges[_idx];
    final techKey = (challenge['technology'] ?? challenge['language'] ?? 'javascript').toString();
    final techLabel = techKey.toUpperCase();
    final diffLabel = (challenge['difficulty'] ?? widget.difficulty).toString();
    final codeLines = (challenge['code'] ?? '').toString().split('\n');
    final logicSteps = challenge['steps'] is List
        ? (challenge['steps'] as List).map((e) => e.toString()).toList()
        : const <String>[];
    final options = (challenge['options'] as List<dynamic>? ?? const [])
        .map((e) => e.toString())
        .toList();
    final expected = (challenge['answer'] ?? challenge['solution'] ?? '').toString();
    final points = (challenge['points'] is num) ? (challenge['points'] as num).toInt() : 150;

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _idx + 1,
        totalChallenges: _challenges.length,
        technologyLabel: techLabel,
        difficultyLabel: diffLabel,
        pointsReward: points,
        streak: _streak,
        title: (challenge['title'] ?? gameTitle).toString(),
        description: (challenge['description'] ?? 'Analyze the code execution and select the exact output.').toString(),
        progressValue: (_idx + 1) / _challenges.length,
        scoreLabel: 'SCORE: $_score pts',
        metrics: [
          GameMetricChip(label: 'CORRECT', value: '$_correctCount/${_challenges.length}'),
        ],
        hint: challenge['hints']?.toString(),
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: extensionForTech(techKey),
        techLabel: techLabel,
        modeLabel: isLogic ? 'Trace logic' : 'Predict output',
        controlsSlot: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                isLogic ? 'SELECT EXPECTED LOGIC RESULT' : 'SELECT PREDICTED CONSOLE OUTPUT',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 0.5,
                  color: UnifiedGameColors.secondaryText(isDark),
                ),
              ),
              const SizedBox(height: 10),
              LayoutBuilder(
                builder: (context, constraints) {
                  final cols = constraints.maxWidth >= 520 ? 2 : 1;
                  const spacing = 10.0;
                  final itemWidth = (constraints.maxWidth - spacing * (cols - 1)) / cols;
                  return Wrap(
                    spacing: spacing,
                    runSpacing: spacing,
                    children: options.map((opt) {
                      final isSelected = _selectedOption == opt;
                      final isCorrectChoice = _submitted && opt == expected;
                      final isWrongChoice = _submitted && isSelected && opt != expected;

                      Color bg = UnifiedGameColors.cardBg(isDark);
                      Color border = UnifiedGameColors.outline(isDark);
                      Color textCol = UnifiedGameColors.primaryText(isDark);

                      if (isCorrectChoice) {
                        bg = UnifiedGameColors.headerHover;
                        border = UnifiedGameColors.mintAccent;
                        textCol = Colors.white;
                      } else if (isWrongChoice) {
                        bg = UnifiedGameColors.errorBg;
                        border = UnifiedGameColors.errorBorder;
                        textCol = UnifiedGameColors.errorText;
                      } else if (isSelected) {
                        bg = UnifiedGameColors.primaryBtnBg(isDark);
                        border = UnifiedGameColors.primaryBtnBg(isDark);
                        textCol = UnifiedGameColors.primaryBtnFg(isDark);
                      }

                      return SizedBox(
                        width: itemWidth,
                        child: InkWell(
                          borderRadius: BorderRadius.circular(10),
                          onTap: (_submitted || _isValidating || widget.isPaused)
                              ? null
                              : () => setState(() => _selectedOption = opt),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                            decoration: BoxDecoration(
                              color: bg,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: border, width: isSelected ? 1.5 : 1),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    opt,
                                    style: TextStyle(
                                      fontFamily: 'monospace',
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w600,
                                      color: textCol,
                                    ),
                                  ),
                                ),
                                if (isCorrectChoice)
                                  const Icon(Icons.check_circle_rounded, size: 16, color: UnifiedGameColors.mintAccent)
                                else if (isWrongChoice)
                                  const Icon(Icons.cancel_rounded, size: 16, color: UnifiedGameColors.errorBorder),
                              ],
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  );
                },
              ),
            ],
          ),
        ),
        footerSlot: UnifiedGameActionFooter(
          helperText: _selectedOption != null
              ? 'Selected output: $_selectedOption'
              : 'Pick the expected result above to verify',
          onReset: _submitted ? null : () => setState(() => _selectedOption = null),
          resetEnabled: _selectedOption != null && !_isValidating && !widget.isPaused,
          onPrimary: _submitted
              ? _nextChallenge
              : ((_selectedOption != null && !_isValidating && !widget.isPaused)
                  ? _checkAnswer
                  : null),
          primaryLabel: _submitted
              ? (_idx + 1 < _challenges.length ? 'Next Challenge' : 'Finish Round')
              : (_isValidating ? 'Checking...' : 'Check Output'),
          isNext: _submitted,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (isLogic && logicSteps.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 14, 14, 4),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    for (int s = 0; s < logicSteps.length; s++) ...[
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                        decoration: BoxDecoration(
                          color: UnifiedGameColors.ideHeaderBg,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: UnifiedGameColors.ideBorder),
                        ),
                        child: Text(
                          logicSteps[s],
                          style: const TextStyle(
                            fontFamily: 'monospace',
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: UnifiedGameColors.mintAccent,
                          ),
                        ),
                      ),
                      if (s < logicSteps.length - 1)
                        const Icon(
                          Icons.arrow_forward_rounded,
                          size: 14,
                          color: UnifiedGameColors.ideMuted,
                        ),
                    ],
                  ],
                ),
              ),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (int i = 0; i < codeLines.length; i++)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: Row(
                        children: [
                          SizedBox(
                            width: 24,
                            child: Text(
                              '${i + 1}',
                              textAlign: TextAlign.right,
                              style: const TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 11,
                                color: UnifiedGameColors.ideMuted,
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          RichText(
                            text: TextSpan(
                              style: const TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 13,
                                color: UnifiedGameColors.ideText,
                                height: 1.5,
                              ),
                              children: highlightCodeSpans(codeLines[i]),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            if (_submitted)
              UnifiedGameFeedbackBanner(
                isCorrect: _isCorrect,
                title: _isCorrect
                    ? 'Exact Output Matched!'
                    : 'Expected Output: $expected',
                message: _verifiedExplanation ?? '',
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
