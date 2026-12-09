import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import '../widgets/unified_game_widgets.dart';

class _MemoryPair {
  final String id;
  final String tech;
  final String term;
  final String definition;

  const _MemoryPair(this.id, this.tech, this.term, this.definition);
}

class _CardSlot {
  final int uid;
  final String pairId;
  final String text;
  final bool isTerm;

  const _CardSlot({
    required this.uid,
    required this.pairId,
    required this.text,
    required this.isTerm,
  });
}

class FlutterMemoryMatch extends StatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;

  const FlutterMemoryMatch({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'all',
    this.difficulty = 'All Levels',
  });

  @override
  State<FlutterMemoryMatch> createState() => _FlutterMemoryMatchState();
}

class _FlutterMemoryMatchState extends State<FlutterMemoryMatch> {
  static const List<_MemoryPair> _allPairs = [
    _MemoryPair('js_1', 'javascript', 'Closure', 'Function retaining outer lexical scope'),
    _MemoryPair('js_2', 'javascript', 'Promise', 'Async proxy for an eventual value'),
    _MemoryPair('js_3', 'javascript', 'Event Loop', 'Queues callbacks after call stack clears'),
    _MemoryPair('py_1', 'python', 'Decorator', 'Wraps functions to extend behavior'),
    _MemoryPair('py_2', 'python', 'Generator', 'Yields values lazily using yield'),
    _MemoryPair('sql_1', 'sql', 'INNER JOIN', 'Returns matching rows from both tables'),
    _MemoryPair('sql_2', 'sql', 'GROUP BY', 'Aggregates rows sharing column values'),
    _MemoryPair('cs_1', 'csharp', 'LINQ', 'Unified declarative query syntax in .NET'),
    _MemoryPair('cs_2', 'csharp', 'async / await', 'Non-blocking Task continuation syntax'),
    _MemoryPair('react_1', 'react', 'useEffect', 'Runs side effects after render commit'),
    _MemoryPair('react_2', 'react', 'Props', 'Read-only inputs passed to components'),
    _MemoryPair('oop_1', 'oop', 'Polymorphism', 'Same interface, distinct implementations'),
    _MemoryPair('dsa_1', 'dsa', 'HashMap', 'O(1) average key-value bucket lookup'),
    _MemoryPair('html_1', 'html', '<main>', 'Landmark wrapper for primary page content'),
    _MemoryPair('css_1', 'css', 'Flexbox', '1D directional axis alignment layout'),
  ];

  List<_CardSlot> _deck = [];
  List<int> _flippedIndices = [];
  Set<String> _matchedPairIds = {};
  int _moves = 0;
  int _mistakes = 0;
  int _score = 0;
  int _totalPairs = 6;
  bool _isLocked = false;
  Timer? _mismatchTimer;

  @override
  void initState() {
    super.initState();
    _initDeck();
  }

  @override
  void dispose() {
    _mismatchTimer?.cancel();
    super.dispose();
  }

  void _initDeck() {
    _mismatchTimer?.cancel();
    final diff = widget.difficulty.toLowerCase();
    final targetPairs = diff == 'beginner' ? 4 : (diff == 'advanced' ? 8 : 6);

    final tech = widget.technology.toLowerCase();
    var pool = tech == 'all'
        ? List<_MemoryPair>.from(_allPairs)
        : _allPairs.where((p) => p.tech == tech).toList();
    if (pool.length < targetPairs) {
      final extra = _allPairs.where((p) => !pool.contains(p)).toList();
      pool = [...pool, ...extra];
    }
    pool.shuffle(Random());
    final selected = pool.take(targetPairs).toList();

    final slots = <_CardSlot>[];
    int uid = 0;
    for (final p in selected) {
      slots.add(_CardSlot(uid: uid++, pairId: p.id, text: p.term, isTerm: true));
      slots.add(_CardSlot(uid: uid++, pairId: p.id, text: p.definition, isTerm: false));
    }
    slots.shuffle(Random());

    setState(() {
      _deck = slots;
      _totalPairs = selected.length;
      _flippedIndices = [];
      _matchedPairIds = {};
      _moves = 0;
      _mistakes = 0;
      _score = 0;
      _isLocked = false;
    });
  }

  void _tapCard(int index) {
    if (widget.isPaused || _isLocked) return;
    final slot = _deck[index];
    if (_matchedPairIds.contains(slot.pairId) || _flippedIndices.contains(index)) return;

    setState(() {
      _flippedIndices.add(index);
    });

    if (_flippedIndices.length == 2) {
      final first = _deck[_flippedIndices[0]];
      final second = _deck[_flippedIndices[1]];
      setState(() {
        _moves += 1;
        _isLocked = true;
      });

      if (first.pairId == second.pairId) {
        final nextMatched = {..._matchedPairIds, first.pairId};
        final nextScore = _score + 120;
        setState(() {
          _matchedPairIds = nextMatched;
          _flippedIndices = [];
          _isLocked = false;
          _score = nextScore;
        });
        widget.onScoreUpdate(nextScore);

        if (nextMatched.length == _totalPairs) {
          final efficiencyBonus = max(0, 300 - (_mistakes * 25));
          final finalScore = nextScore + efficiencyBonus;
          final accuracy = _moves == 0
              ? 100
              : (((_totalPairs / _moves) * 100).clamp(10, 100)).round();
          Future.delayed(const Duration(milliseconds: 350), () {
            if (!mounted) return;
            widget.onScoreUpdate(finalScore);
            widget.onGameOver(finalScore, {
              'moves': _moves,
              'pairs': _totalPairs,
              'accuracy': accuracy,
            });
          });
        }
      } else {
        setState(() => _mistakes += 1);
        _mismatchTimer = Timer(const Duration(milliseconds: 800), () {
          if (!mounted) return;
          setState(() {
            _flippedIndices = [];
            _isLocked = false;
          });
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final techLabel = widget.technology == 'all'
        ? 'MULTI-TECH'
        : widget.technology.toUpperCase();
    final accuracy = _moves == 0
        ? 100
        : (((_matchedPairIds.length / _moves) * 100).clamp(0, 100)).round();

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _matchedPairIds.length,
        totalChallenges: _totalPairs,
        technologyLabel: techLabel,
        difficultyLabel: widget.difficulty,
        pointsReward: 120,
        title: 'Developer Concept Match',
        description: 'Flip cards to pair each programming concept with its definition.',
        progressLabel: 'Pairs Matched',
        progressValue: _totalPairs > 0 ? _matchedPairIds.length / _totalPairs : 0.0,
        scoreLabel: 'SCORE: $_score pts',
        metrics: [
          GameMetricChip(label: 'PAIRS', value: '${_matchedPairIds.length}/$_totalPairs'),
          GameMetricChip(label: 'MOVES', value: '$_moves'),
          GameMetricChip(label: 'ACCURACY', value: '$accuracy%'),
        ],
        hint: 'Concept cards are tagged TERM and explanations are tagged DEF.',
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: 'memory_deck.json',
        techLabel: techLabel,
        modeLabel: 'Match pairs',
        footerSlot: UnifiedGameActionFooter(
          helperText: 'Find all $_totalPairs concept-definition pairs',
          onReset: () {
            _initDeck();
            widget.onScoreUpdate(0);
          },
          resetLabel: 'Shuffle Deck',
          resetEnabled: !widget.isPaused,
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final cols = constraints.maxWidth >= 560 ? 4 : 3;
              return GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _deck.length,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: cols,
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: cols == 4 ? 1.08 : 0.96,
                ),
                itemBuilder: (context, index) {
                  final card = _deck[index];
                  final isMatched = _matchedPairIds.contains(card.pairId);
                  final isOpen = isMatched || _flippedIndices.contains(index);

                  return GestureDetector(
                    onTap: () => _tapCard(index),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 220),
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: isMatched
                            ? UnifiedGameColors.headerHover
                            : (isOpen
                                ? UnifiedGameColors.cardBg(isDark)
                                : UnifiedGameColors.ideHeaderBg),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isMatched
                              ? UnifiedGameColors.mintAccent
                              : (isOpen
                                  ? UnifiedGameColors.goldAccent
                                  : UnifiedGameColors.ideBorder),
                          width: isOpen ? 1.5 : 1.0,
                        ),
                      ),
                      child: AnimatedSwitcher(
                        duration: const Duration(milliseconds: 180),
                        child: isOpen
                            ? Column(
                                key: ValueKey('open_${card.uid}'),
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: isMatched
                                          ? UnifiedGameColors.headerDeep
                                          : UnifiedGameColors.techBadgeBg(isDark),
                                      borderRadius: BorderRadius.circular(99),
                                    ),
                                    child: Text(
                                      card.isTerm ? 'TERM' : 'DEF',
                                      style: TextStyle(
                                        fontSize: 8.5,
                                        fontWeight: FontWeight.w800,
                                        color: isMatched
                                            ? UnifiedGameColors.mintAccent
                                            : UnifiedGameColors.techBadgeText(isDark),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 5),
                                  Text(
                                    card.text,
                                    textAlign: TextAlign.center,
                                    maxLines: 3,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: card.isTerm ? 11.5 : 10,
                                      fontWeight: card.isTerm ? FontWeight.w800 : FontWeight.w600,
                                      height: 1.25,
                                      color: isMatched
                                          ? Colors.white
                                          : UnifiedGameColors.primaryText(isDark),
                                    ),
                                  ),
                                ],
                              )
                            : Center(
                                key: ValueKey('closed_${card.uid}'),
                                child: const Icon(
                                  Icons.code_rounded,
                                  size: 24,
                                  color: UnifiedGameColors.mintAccent,
                                ),
                              ),
                      ),
                    ),
                  );
                },
              );
            },
          ),
        ),
      ),
      practiceGuide: const UnifiedPracticeGuideSection(
        slug: 'memory-match',
        title: 'Memory Match',
      ),
    );
  }
}
