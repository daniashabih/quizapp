import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import '../widgets/unified_game_widgets.dart';

class _FallingWord {
  final String text;
  final double xPercent;
  double yPercent;

  _FallingWord({
    required this.text,
    required this.xPercent,
    required this.yPercent,
  });
}

class FlutterWordRain extends StatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;

  const FlutterWordRain({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
  });

  @override
  State<FlutterWordRain> createState() => _FlutterWordRainState();
}

class _FlutterWordRainState extends State<FlutterWordRain> {
  static const Map<String, List<String>> _techWords = {
    'javascript': ['async', 'await', 'const', 'promise', 'closure', 'filter', 'map', 'fetch', 'reduce'],
    'python': ['def', 'lambda', 'yield', 'asyncio', 'import', 'tuple', 'dict', 'comprehension'],
    'csharp': ['class', 'record', 'public', 'static', 'await', 'linq', 'override', 'sealed'],
    'sql': ['select', 'where', 'having', 'group', 'order', 'join', 'limit', 'index'],
    'all': ['async', 'await', 'return', 'select', 'promise', 'lambda', 'class', 'struct', 'filter', 'yield'],
  };

  final TextEditingController _inputCtrl = TextEditingController();
  final FocusNode _focusNode = FocusNode();
  final List<_FallingWord> _activeWords = [];
  final Random _rng = Random();

  Timer? _loop;
  int _tickCount = 0;
  int _score = 0;
  int _lives = 5;
  int _level = 1;
  int _cleared = 0;
  bool _ended = false;

  @override
  void initState() {
    super.initState();
    _startLoop();
  }

  @override
  void dispose() {
    _loop?.cancel();
    _inputCtrl.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  double get _baseSpeed {
    final diff = widget.difficulty.toLowerCase();
    final diffMult = diff == 'beginner' ? 0.72 : (diff == 'advanced' ? 1.35 : 1.0);
    return (0.0085 + (_level * 0.0014)) * diffMult;
  }

  void _startLoop() {
    _loop?.cancel();
    _spawnWord();
    _loop = Timer.periodic(const Duration(milliseconds: 50), (_) {
      if (!mounted || widget.isPaused || _ended) return;

      _tickCount += 1;
      final spawnInterval = max(24, 52 - (_level * 4));
      if (_tickCount % spawnInterval == 0 && _activeWords.length < 6) {
        _spawnWord();
      }

      bool changed = false;
      final missed = <_FallingWord>[];
      for (final word in _activeWords) {
        word.yPercent += _baseSpeed;
        changed = true;
        if (word.yPercent >= 0.92) {
          missed.add(word);
        }
      }

      if (missed.isNotEmpty) {
        for (final m in missed) {
          _activeWords.remove(m);
        }
        _lives = max(0, _lives - missed.length);
        if (_lives <= 0) {
          _triggerGameOver();
          return;
        }
      }

      if (changed) {
        setState(() {});
      }
    });
  }

  void _spawnWord() {
    final pool = _techWords[widget.technology.toLowerCase()] ?? _techWords['all']!;
    final pick = pool[_rng.nextInt(pool.length)];
    final x = 0.08 + _rng.nextDouble() * 0.64;
    _activeWords.add(_FallingWord(text: pick, xPercent: x, yPercent: 0.04));
  }

  void _onInputChanged(String val) {
    if (widget.isPaused || _ended) return;
    final clean = val.trim().toLowerCase();
    if (clean.isEmpty) return;

    final hitIndex = _activeWords.indexWhere((w) => w.text.toLowerCase() == clean);
    if (hitIndex != -1) {
      final hit = _activeWords.removeAt(hitIndex);
      _inputCtrl.clear();
      setState(() {
        _cleared += 1;
        _score += (hit.text.length * 10) + (_level * 5);
        _level = 1 + (_cleared ~/ 6);
      });
      widget.onScoreUpdate(_score);
      if (_activeWords.isEmpty) {
        _spawnWord();
      }
    }
  }

  void _triggerGameOver() {
    if (_ended) return;
    _ended = true;
    _loop?.cancel();
    widget.onGameOver(_score, {
      'cleared': _cleared,
      'level': _level,
      'accuracy': 100,
    });
  }

  void _resetGame() {
    setState(() {
      _activeWords.clear();
      _tickCount = 0;
      _score = 0;
      _lives = 5;
      _level = 1;
      _cleared = 0;
      _ended = false;
      _inputCtrl.clear();
    });
    widget.onScoreUpdate(0);
    _startLoop();
  }

  @override
  Widget build(BuildContext context) {
    final techLabel = widget.technology == 'all' ? 'DEV KEYWORDS' : widget.technology.toUpperCase();

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _level,
        totalChallenges: 10,
        technologyLabel: techLabel,
        difficultyLabel: widget.difficulty,
        title: 'Keyword Word Rain',
        description: 'Type falling developer keywords before they hit the terminal floor.',
        progressLabel: 'Level $_level',
        progressValue: ((_cleared % 6) / 6.0).clamp(0.05, 1.0),
        scoreLabel: 'SCORE: $_score pts',
        metrics: [
          GameMetricChip(label: 'CLEARED', value: '$_cleared'),
          GameMetricChip(label: 'LIVES', value: '$_lives / 5'),
          GameMetricChip(label: 'LEVEL', value: '$_level'),
        ],
        hint: 'Match the exact lowercase keyword and press nothing extra — it auto-clears.',
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: 'word_rain.sh',
        techLabel: techLabel,
        modeLabel: 'Live stream',
        footerSlot: UnifiedGameActionFooter(
          helperText: 'Cleared $_cleared keywords · $_lives lives remaining',
          onReset: _resetGame,
          resetLabel: 'Restart Rain',
          resetEnabled: !widget.isPaused,
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: List.generate(5, (i) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 4),
                        child: Icon(
                          Icons.favorite_rounded,
                          size: 16,
                          color: i < _lives
                              ? UnifiedGameColors.errorSoft
                              : UnifiedGameColors.ideMuted.withValues(alpha: 0.3),
                        ),
                      );
                    }),
                  ),
                  Text(
                    'SPEED x$_level',
                    style: const TextStyle(
                      fontFamily: 'monospace',
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: UnifiedGameColors.mintAccent,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Container(
                height: 250,
                decoration: BoxDecoration(
                  color: UnifiedGameColors.ideHeaderBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: UnifiedGameColors.ideBorder),
                ),
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    return Stack(
                      children: [
                        for (final word in _activeWords)
                          Positioned(
                            left: (constraints.maxWidth - 110) * word.xPercent.clamp(0.02, 0.85),
                            top: (constraints.maxHeight - 36) * word.yPercent.clamp(0.02, 0.92),
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                              decoration: BoxDecoration(
                                color: word.yPercent > 0.7
                                    ? UnifiedGameColors.errorText
                                    : UnifiedGameColors.headerHover,
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(
                                  color: word.yPercent > 0.7
                                      ? UnifiedGameColors.errorSoft
                                      : UnifiedGameColors.mintAccent,
                                ),
                              ),
                              child: Text(
                                word.text,
                                style: const TextStyle(
                                  fontFamily: 'monospace',
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w700,
                                  color: Colors.white,
                                ),
                              ),
                            ),
                          ),
                      ],
                    );
                  },
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _inputCtrl,
                focusNode: _focusNode,
                enabled: !widget.isPaused && !_ended,
                autocorrect: false,
                enableSuggestions: false,
                onChanged: _onInputChanged,
                style: const TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 14,
                  color: UnifiedGameColors.ideText,
                ),
                cursorColor: UnifiedGameColors.mintAccent,
                decoration: InputDecoration(
                  filled: true,
                  fillColor: UnifiedGameColors.ideBg,
                  hintText: 'Type a falling keyword...',
                  hintStyle: const TextStyle(color: UnifiedGameColors.ideMuted, fontSize: 12.5),
                  prefixIcon: const Icon(Icons.terminal_rounded, color: UnifiedGameColors.mintAccent, size: 18),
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
            ],
          ),
        ),
      ),
      practiceGuide: const UnifiedPracticeGuideSection(
        slug: 'word-rain',
        title: 'Word Rain',
      ),
    );
  }
}
