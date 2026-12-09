import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import '../widgets/unified_game_widgets.dart';

class FlutterSpeedTyping extends StatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;
  final String gameSlug;

  const FlutterSpeedTyping({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
    this.gameSlug = 'speed-typing',
  });

  @override
  State<FlutterSpeedTyping> createState() => _FlutterSpeedTypingState();
}

class _FlutterSpeedTypingState extends State<FlutterSpeedTyping> {
  static const Map<String, List<String>> _typingPrompts = {
    'javascript': [
      'const users = await fetchUsers(); return users.filter(u => u.active).map(u => u.name);',
      'export function debounce(fn, delay = 250) { let id; return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), delay); }; }',
    ],
    'python': [
      'def normalize_scores(items): return [round(x / max(items), 2) for x in items if x > 0]',
      'async with session.get(endpoint) as resp: payload = await resp.json()',
    ],
    'csharp': [
      'public record ApiResult<T>(bool Success, T? Data, string? Error);',
      'var topUsers = users.Where(u => u.IsActive).OrderByDescending(u => u.Points).Take(5).ToList();',
    ],
    'sql': [
      'SELECT d.name, COUNT(e.id) AS total FROM departments d LEFT JOIN employees e ON e.dept_id = d.id GROUP BY d.name;',
    ],
    'agile-devops': [
      'Continuous integration verifies pull requests via automated unit tests, static linting, and containerized builds.',
    ],
  };

  static const Map<String, List<String>> _keywordBanks = {
    'javascript': ['async', 'await', 'Promise', 'closure', 'prototype', 'filter', 'reduce', 'export'],
    'python': ['lambda', 'yield', 'asyncio', 'dataclass', 'enumerate', 'comprehension', 'tuple'],
    'csharp': ['namespace', 'interface', 'record', 'LINQ', 'Task', 'override', 'sealed', 'readonly'],
    'sql': ['SELECT', 'HAVING', 'GROUP', 'ORDER', 'INNER', 'COALESCE', 'INDEX', 'JOIN'],
    'all': ['async', 'await', 'interface', 'SELECT', 'return', 'Promise', 'override', 'export', 'lambda', 'filter'],
  };

  static const List<String> _syntaxDrills = [
    'const fn = (a, b = []) => ({ sum: a?.val ?? 0, items: [...b] });',
    'Dictionary<string, List<int>> map = new() { ["ok"] = [200, 201] };',
    r'items?.forEach((el) => console.log(`[${el.id}] => ${el.score}`));',
  ];

  final TextEditingController _inputCtrl = TextEditingController();
  final FocusNode _focusNode = FocusNode();

  late String _targetText;
  String _typed = '';
  int _elapsedMs = 0;
  int _remainingSec = 60;
  int _wordsCleared = 0;
  int _corrections = 0;
  bool _mistakeLocked = false;
  bool _completed = false;
  Timer? _ticker;
  int _wordIdx = 0;
  List<String> _sprintWords = [];

  bool get _isSixtySec => widget.gameSlug == 'sixty-second-challenge';
  bool get _isErrorFree => widget.gameSlug == 'error-free-typing';
  bool get _isSyntax => widget.gameSlug == 'syntax-typing';
  bool get _isCodeTyping => widget.gameSlug == 'code-typing';

  @override
  void initState() {
    super.initState();
    _initSession();
  }

  @override
  void dispose() {
    _ticker?.cancel();
    _inputCtrl.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _initSession() {
    _ticker?.cancel();
    _inputCtrl.clear();

    final tech = widget.technology.toLowerCase();
    final diff = widget.difficulty.toLowerCase();

    if (_isSixtySec) {
      final pool = _keywordBanks[tech] ?? _keywordBanks['all']!;
      _sprintWords = List<String>.from(pool)..shuffle(Random());
      _wordIdx = 0;
      _targetText = _sprintWords.first;
    } else if (_isSyntax) {
      final pickIdx = diff == 'advanced' ? 2 : (diff == 'intermediate' ? 1 : 0);
      _targetText = _syntaxDrills[pickIdx % _syntaxDrills.length];
    } else {
      final prompts = _typingPrompts[tech] ??
          _typingPrompts.values.expand((list) => list).toList();
      final idx = diff == 'advanced' && prompts.length > 1 ? 1 : 0;
      _targetText = prompts[idx % prompts.length];
    }

    setState(() {
      _typed = '';
      _elapsedMs = 0;
      _remainingSec = 60;
      _wordsCleared = 0;
      _corrections = 0;
      _mistakeLocked = false;
      _completed = false;
    });
  }

  void _startTickerIfNeeded() {
    if (_ticker != null || _completed) return;
    _ticker = Timer.periodic(const Duration(milliseconds: 250), (t) {
      if (!mounted || _completed) {
        t.cancel();
        return;
      }
      if (widget.isPaused) return;
      setState(() {
        _elapsedMs += 250;
        if (_isSixtySec) {
          _remainingSec = max(0, 60 - (_elapsedMs ~/ 1000));
        }
      });
      if (_isSixtySec && _remainingSec <= 0) {
        _finishSixtySecondSprint();
      }
    });
  }

  void _finishSixtySecondSprint() {
    if (_completed) return;
    _ticker?.cancel();
    _completed = true;
    final finalScore = (_wordsCleared * 35) + _wpm;
    widget.onScoreUpdate(finalScore);
    widget.onGameOver(finalScore, {
      'wpm': _wpm,
      'wordsCleared': _wordsCleared,
      'accuracy': 100,
      'durationSeconds': 60,
    });
  }

  int get _wpm {
    final secs = max(1, _elapsedMs / 1000.0);
    final chars = _isSixtySec ? _wordsCleared * 6 : _typed.length;
    return ((chars / 5.0) / (secs / 60.0)).round();
  }

  int get _accuracy {
    if (_typed.isEmpty) return 100;
    int correct = 0;
    for (int i = 0; i < _typed.length && i < _targetText.length; i++) {
      if (_typed[i] == _targetText[i]) correct++;
    }
    return ((correct / _typed.length) * 100).round();
  }

  void _onChanged(String val) {
    if (widget.isPaused || _completed) return;
    if (val.isNotEmpty) _startTickerIfNeeded();

    if (_isSixtySec) {
      setState(() => _typed = val);
      if (val.trim() == _targetText) {
        _wordIdx = (_wordIdx + 1) % _sprintWords.length;
        if (_wordIdx == 0) _sprintWords.shuffle(Random());
        _inputCtrl.clear();
        setState(() {
          _wordsCleared += 1;
          _typed = '';
          _targetText = _sprintWords[_wordIdx];
        });
        widget.onScoreUpdate(_wordsCleared * 35);
      }
      return;
    }

    if (_isErrorFree && _mistakeLocked && val.length > _typed.length) {
      _inputCtrl.text = _typed;
      _inputCtrl.selection = TextSelection.fromPosition(TextPosition(offset: _typed.length));
      return;
    }

    bool hasMismatch = false;
    for (int i = 0; i < val.length && i < _targetText.length; i++) {
      if (val[i] != _targetText[i]) {
        hasMismatch = true;
        break;
      }
    }
    if (hasMismatch && _isErrorFree && val.length > _typed.length) {
      _corrections += 1;
    }

    setState(() {
      _typed = val;
      _mistakeLocked = _isErrorFree && (hasMismatch || val.length > _targetText.length);
    });

    if (val == _targetText) {
      _ticker?.cancel();
      _completed = true;
      final durationSec = max(1, (_elapsedMs / 1000).round());
      final penalty = _corrections * 10;
      final finalScore = max(50, (_wpm * 5) + (_accuracy * 2) - penalty);
      widget.onScoreUpdate(finalScore);
      widget.onGameOver(finalScore, {
        'wpm': _wpm,
        'accuracy': _accuracy,
        'durationSeconds': durationSec,
        'corrections': _corrections,
      });
    }
  }

  String _modeTitle() {
    switch (widget.gameSlug) {
      case 'code-typing':
        return 'Code Typing';
      case 'sixty-second-challenge':
        return '60-Second Sprint';
      case 'error-free-typing':
        return 'Error-Free Typing';
      case 'syntax-typing':
        return 'Syntax Typing';
      default:
        return 'Speed Typing';
    }
  }

  @override
  Widget build(BuildContext context) {
    final techLabel = widget.technology == 'all' ? 'DEV TEXT' : widget.technology.toUpperCase();
    final progress = _isSixtySec
        ? ((60 - _remainingSec) / 60.0)
        : (_targetText.isEmpty ? 0.0 : (_typed.length / _targetText.length).clamp(0.0, 1.0));

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: 1,
        totalChallenges: 1,
        technologyLabel: techLabel,
        difficultyLabel: widget.difficulty,
        title: _modeTitle(),
        description: _isSixtySec
            ? 'Type as many keywords accurately before the 60-second timer ends.'
            : (_isErrorFree
                ? 'Zero-tolerance mode: fix typos with Backspace before advancing.'
                : 'Type the exact snippet with speed and precision.'),
        progressLabel: _isSixtySec ? 'Time Elapsed' : 'Completion',
        progressValue: progress,
        scoreLabel: '$_wpm WPM',
        metrics: [
          GameMetricChip(label: 'WPM', value: '$_wpm'),
          GameMetricChip(label: 'ACCURACY', value: '$_accuracy%'),
          if (_isSixtySec)
            GameMetricChip(label: 'TIME', value: '${_remainingSec}s')
          else if (_isErrorFree)
            GameMetricChip(label: 'CORRECTIONS', value: '$_corrections'),
        ],
        hint: 'Tap inside the dark editor below to start typing immediately.',
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: _isCodeTyping || _isSyntax ? extensionForTech(widget.technology, 'typing.code') : 'typing.txt',
        techLabel: techLabel,
        modeLabel: _isSixtySec ? '${_remainingSec}s left' : '${(progress * 100).round()}%',
        footerSlot: UnifiedGameActionFooter(
          helperText: _isSixtySec
              ? '$_wordsCleared keywords cleared so far'
              : 'Typed ${_typed.length} / ${_targetText.length} characters',
          onReset: () {
            _initSession();
            widget.onScoreUpdate(0);
          },
          resetLabel: 'Reset Drill',
          resetEnabled: !widget.isPaused,
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: UnifiedGameColors.ideHeaderBg,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: _mistakeLocked ? UnifiedGameColors.errorBorder : UnifiedGameColors.ideBorder,
                  ),
                ),
                child: RichText(
                  text: TextSpan(
                    style: const TextStyle(
                      fontFamily: 'monospace',
                      fontSize: _isSixtySecConst ? 18 : 14,
                      height: 1.6,
                    ),
                    children: [
                      for (int i = 0; i < _targetText.length; i++)
                        TextSpan(
                          text: _targetText[i],
                          style: TextStyle(
                            color: i < _typed.length
                                ? (_typed[i] == _targetText[i]
                                    ? UnifiedGameColors.mintAccent
                                    : UnifiedGameColors.errorBg)
                                : (i == _typed.length ? Colors.white : UnifiedGameColors.ideMuted),
                            backgroundColor: i < _typed.length && _typed[i] != _targetText[i]
                                ? UnifiedGameColors.errorText.withValues(alpha: 0.7)
                                : (i == _typed.length ? UnifiedGameColors.headerHover : null),
                            fontWeight: i == _typed.length ? FontWeight.w800 : FontWeight.w500,
                          ),
                        ),
                    ],
                  ),
                ),
              ),
              if (_mistakeLocked) ...[
                const SizedBox(height: 10),
                const UnifiedGameFeedbackBanner(
                  isCorrect: false,
                  title: 'Typo Detected — Input Locked',
                  message: 'Press Backspace to clear the mismatched character and resume.',
                ),
              ],
              const SizedBox(height: 12),
              TextField(
                controller: _inputCtrl,
                focusNode: _focusNode,
                enabled: !widget.isPaused && !_completed,
                autocorrect: false,
                enableSuggestions: false,
                minLines: _isCodeTyping ? 2 : 1,
                maxLines: _isCodeTyping ? 4 : 2,
                onChanged: _onChanged,
                style: const TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 13.5,
                  color: UnifiedGameColors.ideText,
                ),
                cursorColor: UnifiedGameColors.mintAccent,
                decoration: InputDecoration(
                  filled: true,
                  fillColor: UnifiedGameColors.ideBg,
                  hintText: _isSixtySec
                      ? 'Type "$_targetText"...'
                      : 'Start typing the snippet above...',
                  hintStyle: const TextStyle(color: UnifiedGameColors.ideMuted, fontSize: 12.5),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: const BorderSide(color: UnifiedGameColors.ideBorder),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(10),
                    borderSide: const BorderSide(color: UnifiedGameColors.mintAccent, width: 1.5),
                  ),
                ),
              ),
              if (_isSyntax || _isCodeTyping) ...[
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: const ['=>', '??', '{}', '[]', '===', ';'].map((sym) {
                    return Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.ideHeaderBg,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: UnifiedGameColors.ideBorder),
                      ),
                      child: Text(
                        sym,
                        style: const TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 11,
                          color: UnifiedGameColors.mintAccent,
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ],
            ],
          ),
        ),
      ),
      practiceGuide: UnifiedPracticeGuideSection(
        slug: widget.gameSlug,
        title: _modeTitle(),
      ),
    );
  }

  static const bool _isSixtySecConst = false;
}
