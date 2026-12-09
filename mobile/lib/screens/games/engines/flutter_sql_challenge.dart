import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../providers/game_provider.dart';
import '../widgets/unified_game_widgets.dart';

class FlutterSqlChallenge extends ConsumerStatefulWidget {
  final Function(int score, Map<String, dynamic> metadata) onGameOver;
  final Function(int score) onScoreUpdate;
  final bool isPaused;
  final String technology;
  final String difficulty;

  const FlutterSqlChallenge({
    super.key,
    required this.onGameOver,
    required this.onScoreUpdate,
    this.isPaused = false,
    this.technology = 'sql',
    this.difficulty = 'All Levels',
  });

  @override
  ConsumerState<FlutterSqlChallenge> createState() => _FlutterSqlChallengeState();
}

class _FlutterSqlChallengeState extends ConsumerState<FlutterSqlChallenge> {
  static const List<Map<String, dynamic>> _fallbackScenarios = [
    {
      'id': 'sql_beg_1',
      'technology': 'sql',
      'difficulty': 'Beginner',
      'title': 'Filter High-Performing Engineers',
      'description': 'Write a SQL query to select name and salary of active engineers earning over 80000.',
      'tableName': 'employees',
      'columns': ['id', 'name', 'department', 'salary'],
      'sampleRows': [
        ['1', 'Maya Lin', 'Engineering', '95000'],
        ['2', 'Alex Ortiz', 'Design', '78000'],
        ['3', 'Sam Patel', 'Engineering', '88000'],
      ],
      'expectedKeywords': ['select', 'from', 'employees', 'where', '80000'],
      'starterSql': 'SELECT name, salary\nFROM employees\nWHERE ',
      'solutionSql': 'SELECT name, salary FROM employees WHERE department = \'Engineering\' AND salary > 80000;',
      'resultColumns': ['name', 'salary'],
      'resultRows': [
        ['Maya Lin', '95000'],
        ['Sam Patel', '88000'],
      ],
      'hints': 'Filter rows with WHERE department = \'Engineering\' AND salary > 80000.',
      'explanation': 'WHERE restricts rows before projection, returning Maya Lin and Sam Patel.',
    },
    {
      'id': 'sql_int_1',
      'technology': 'mysql',
      'difficulty': 'Intermediate',
      'title': 'Average Order Spend by Customer',
      'description': 'Group orders by customer_id and show customers whose total exceeds 500.',
      'tableName': 'orders',
      'columns': ['order_id', 'customer_id', 'amount'],
      'sampleRows': [
        ['101', 'C1', '320'],
        ['102', 'C1', '260'],
        ['103', 'C2', '150'],
      ],
      'expectedKeywords': ['select', 'from', 'orders', 'group by', 'having'],
      'starterSql': 'SELECT customer_id, SUM(amount) AS total\nFROM orders\n',
      'solutionSql': 'SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id HAVING SUM(amount) > 500;',
      'resultColumns': ['customer_id', 'total'],
      'resultRows': [
        ['C1', '580'],
      ],
      'hints': 'Use GROUP BY customer_id together with HAVING SUM(amount) > 500.',
      'explanation': 'HAVING filters aggregated groups after GROUP BY evaluates SUM(amount).',
    },
    {
      'id': 'sql_adv_1',
      'technology': 'sql',
      'difficulty': 'Advanced',
      'title': 'Top 2 Products by Revenue',
      'description': 'Sort products by total revenue descending and return the top 2 rows.',
      'tableName': 'products',
      'columns': ['id', 'sku', 'revenue'],
      'sampleRows': [
        ['1', 'PRO-10', '4200'],
        ['2', 'BASIC-2', '1200'],
        ['3', 'ULTRA-9', '6800'],
      ],
      'expectedKeywords': ['select', 'from', 'products', 'order by', 'desc', 'limit'],
      'starterSql': 'SELECT sku, revenue\nFROM products\n',
      'solutionSql': 'SELECT sku, revenue FROM products ORDER BY revenue DESC LIMIT 2;',
      'resultColumns': ['sku', 'revenue'],
      'resultRows': [
        ['ULTRA-9', '6800'],
        ['PRO-10', '4200'],
      ],
      'hints': 'Combine ORDER BY revenue DESC with LIMIT 2.',
      'explanation': 'ORDER BY ... DESC sorts highest-first before LIMIT 2 slices the result set.',
    },
  ];

  static const List<String> _sqlTokens = [
    'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC', 'LIMIT', 'COUNT(*)', 'SUM('
  ];

  final TextEditingController _sqlCtrl = TextEditingController();
  bool _isLoading = true;
  bool _isValidating = false;
  List<Map<String, dynamic>> _scenarios = [];
  int _idx = 0;
  bool _executed = false;
  bool _isCorrect = false;
  int _score = 0;
  int _correctCount = 0;
  String? _feedbackExplanation;

  @override
  void initState() {
    super.initState();
    _loadScenarios();
  }

  @override
  void dispose() {
    _sqlCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadScenarios() async {
    setState(() => _isLoading = true);
    List<Map<String, dynamic>> fetched = [];
    try {
      fetched = await ref.read(gameRepositoryProvider).getChallenges(
            'sql-challenge',
            technology: widget.technology != 'all' ? widget.technology : null,
            difficulty: widget.difficulty != 'All Levels' ? widget.difficulty : null,
          );
    } catch (_) {}

    if (fetched.isEmpty) {
      final filtered = _fallbackScenarios.where((s) {
        final lang = (s['technology'] ?? 'sql').toString().toLowerCase();
        final diff = (s['difficulty'] ?? 'Beginner').toString().toLowerCase();
        final techOk = widget.technology == 'all' || lang == widget.technology.toLowerCase();
        final diffOk = widget.difficulty == 'All Levels' || diff == widget.difficulty.toLowerCase();
        return techOk && diffOk;
      }).toList();
      fetched = filtered.isNotEmpty ? filtered : _fallbackScenarios;
    }

    if (!mounted) return;
    setState(() {
      _scenarios = fetched;
      _idx = 0;
      _executed = false;
      _isCorrect = false;
      _isLoading = false;
    });
    _seedEditor();
  }

  void _seedEditor() {
    if (_scenarios.isEmpty) return;
    _sqlCtrl.text = (_scenarios[_idx]['starterSql'] ?? 'SELECT * FROM ').toString();
  }

  Future<void> _runQuery() async {
    if (_scenarios.isEmpty || _isValidating || widget.isPaused) return;
    final query = _sqlCtrl.text.trim();
    if (query.isEmpty) return;

    final scenario = _scenarios[_idx];
    final id = (scenario['id'] ?? scenario['_id'] ?? '').toString();
    setState(() => _isValidating = true);

    bool correct = _localVerifySql(query, scenario);
    String? explanation = scenario['explanation']?.toString();
    int earned = (scenario['points'] is num) ? (scenario['points'] as num).toInt() : 200;

    try {
      final res = await ref.read(gameRepositoryProvider).verifyChallenge(
            'sql-challenge',
            id,
            query,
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
    final newlyCorrect = correct && !_executed;
    setState(() {
      _isValidating = false;
      _executed = true;
      _isCorrect = correct;
      _feedbackExplanation = explanation;
      if (newlyCorrect) {
        _score += earned;
        _correctCount += 1;
      }
    });
    if (newlyCorrect) {
      widget.onScoreUpdate(_score);
    }
  }

  bool _localVerifySql(String query, Map<String, dynamic> scenario) {
    final normalized = query.toLowerCase().replaceAll(RegExp(r'\s+'), ' ');
    final keywords = (scenario['expectedKeywords'] as List<dynamic>? ?? ['select', 'from'])
        .map((e) => e.toString().toLowerCase())
        .toList();
    return keywords.every((kw) => normalized.contains(kw));
  }

  void _nextScenario() {
    if (_idx + 1 < _scenarios.length) {
      setState(() {
        _idx += 1;
        _executed = false;
        _isCorrect = false;
        _feedbackExplanation = null;
      });
      _seedEditor();
    } else {
      final accuracy = _scenarios.isEmpty ? 100 : ((_correctCount / _scenarios.length) * 100).round();
      widget.onGameOver(_score, {
        'solved': _correctCount,
        'total': _scenarios.length,
        'accuracy': accuracy,
      });
    }
  }

  Widget _buildTablePreview(
    BuildContext context, {
    required String title,
    required List<String> columns,
    required List<List<String>> rows,
    bool darkMode = false,
  }) {
    final isDark = darkMode || Theme.of(context).brightness == Brightness.dark;
    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        color: darkMode ? UnifiedGameColors.ideHeaderBg : UnifiedGameColors.mutedSurface(isDark),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: darkMode ? UnifiedGameColors.ideBorder : UnifiedGameColors.outline(isDark),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
            child: Row(
              children: [
                Icon(
                  Icons.table_chart_outlined,
                  size: 14,
                  color: darkMode
                      ? UnifiedGameColors.mintAccent
                      : UnifiedGameColors.secondaryText(isDark),
                ),
                const SizedBox(width: 6),
                Text(
                  title,
                  style: TextStyle(
                    fontSize: 11,
                    fontFamily: 'monospace',
                    fontWeight: FontWeight.w700,
                    color: darkMode
                        ? UnifiedGameColors.mintAccent
                        : UnifiedGameColors.primaryText(isDark),
                  ),
                ),
              ],
            ),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: DataTable(
              headingRowHeight: 32,
              dataRowMinHeight: 30,
              dataRowMaxHeight: 34,
              columnSpacing: 16,
              horizontalMargin: 10,
              columns: columns
                  .map(
                    (c) => DataColumn(
                      label: Text(
                        c,
                        style: TextStyle(
                          fontSize: 11,
                          fontFamily: 'monospace',
                          fontWeight: FontWeight.w700,
                          color: darkMode
                              ? UnifiedGameColors.goldAccent
                              : UnifiedGameColors.primaryText(isDark),
                        ),
                      ),
                    ),
                  )
                  .toList(),
              rows: rows
                  .map(
                    (r) => DataRow(
                      cells: r
                          .map(
                            (cell) => DataCell(
                              Text(
                                cell,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontFamily: 'monospace',
                                  color: darkMode
                                      ? UnifiedGameColors.ideText
                                      : UnifiedGameColors.secondaryText(isDark),
                                ),
                              ),
                            ),
                          )
                          .toList(),
                    ),
                  )
                  .toList(),
            ),
          ),
        ],
      ),
    );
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
            Text('Loading database schemas...', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          ],
        ),
      );
    }

    if (_scenarios.isEmpty) {
      return const Center(child: Text('No SQL challenges available.'));
    }

    final scenario = _scenarios[_idx];
    final tableName = (scenario['tableName'] ?? 'records').toString();
    final columns = (scenario['columns'] as List<dynamic>? ?? ['id', 'value'])
        .map((e) => e.toString())
        .toList();
    final sampleRows = (scenario['sampleRows'] as List<dynamic>? ?? [])
        .map((r) => (r as List<dynamic>).map((c) => c.toString()).toList())
        .toList();
    final resultCols = (scenario['resultColumns'] as List<dynamic>? ?? columns)
        .map((e) => e.toString())
        .toList();
    final resultRows = (scenario['resultRows'] as List<dynamic>? ?? sampleRows)
        .map((r) => (r as List<dynamic>).map((c) => c.toString()).toList())
        .toList();
    final techLabel = (scenario['technology'] ?? 'SQL').toString().toUpperCase();
    final diffLabel = (scenario['difficulty'] ?? widget.difficulty).toString();

    return UnifiedResponsiveGameLayout(
      infoCard: UnifiedChallengeInfoCard(
        challengeNumber: _idx + 1,
        totalChallenges: _scenarios.length,
        technologyLabel: techLabel,
        difficultyLabel: diffLabel,
        pointsReward: 200,
        title: (scenario['title'] ?? 'SQL Query Challenge').toString(),
        description: (scenario['description'] ?? 'Write and execute a valid SQL query.').toString(),
        progressValue: (_idx + 1) / _scenarios.length,
        scoreLabel: 'SCORE: $_score pts',
        metrics: [
          GameMetricChip(label: 'SOLVED', value: '$_correctCount/${_scenarios.length}'),
        ],
        extraControls: _buildTablePreview(
          context,
          title: 'Table: $tableName',
          columns: columns,
          rows: sampleRows,
        ),
        hint: scenario['hints']?.toString(),
      ),
      workspace: UnifiedDarkCodeWindow(
        fileName: 'query.sql',
        techLabel: techLabel,
        modeLabel: 'Run query',
        footerSlot: UnifiedGameActionFooter(
          helperText: 'Use the SQL keyword buttons or edit directly',
          onReset: () {
            setState(() {
              _executed = false;
              _isCorrect = false;
            });
            _seedEditor();
          },
          resetEnabled: !widget.isPaused && !_isValidating,
          onPrimary: (_executed && _isCorrect)
              ? _nextScenario
              : ((widget.isPaused || _isValidating) ? null : _runQuery),
          primaryLabel: (_executed && _isCorrect)
              ? (_idx + 1 < _scenarios.length ? 'Next Query' : 'Finish Round')
              : (_isValidating ? 'Executing...' : 'Execute Query'),
          primaryIcon: Icons.play_arrow_rounded,
          isNext: _executed && _isCorrect,
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: UnifiedGameColors.ideHeaderBg,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: UnifiedGameColors.ideBorder),
                ),
                child: TextField(
                  controller: _sqlCtrl,
                  enabled: !widget.isPaused && !_isValidating,
                  minLines: 4,
                  maxLines: 7,
                  style: const TextStyle(
                    fontFamily: 'monospace',
                    fontSize: 13,
                    height: 1.5,
                    color: UnifiedGameColors.ideText,
                  ),
                  cursorColor: UnifiedGameColors.mintAccent,
                  decoration: const InputDecoration(
                    hintText: 'SELECT ... FROM ...',
                    hintStyle: TextStyle(color: UnifiedGameColors.ideMuted),
                    border: InputBorder.none,
                    isDense: true,
                    contentPadding: EdgeInsets.zero,
                  ),
                ),
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: _sqlTokens.map((tok) {
                  return InkWell(
                    borderRadius: BorderRadius.circular(7),
                    onTap: widget.isPaused
                        ? null
                        : () {
                            final current = _sqlCtrl.text;
                            final spacer = current.isEmpty || current.endsWith(' ') || current.endsWith('\n')
                                ? ''
                                : ' ';
                            _sqlCtrl.text = '$current$spacer$tok ';
                            _sqlCtrl.selection = TextSelection.fromPosition(
                              TextPosition(offset: _sqlCtrl.text.length),
                            );
                          },
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.ideHeaderBg,
                        borderRadius: BorderRadius.circular(7),
                        border: Border.all(color: UnifiedGameColors.ideBorder),
                      ),
                      child: Text(
                        tok,
                        style: const TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: UnifiedGameColors.mintAccent,
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
              if (_executed) ...[
                const SizedBox(height: 14),
                if (_isCorrect) ...[
                  _buildTablePreview(
                    context,
                    title: 'Query Output (${resultRows.length} rows)',
                    columns: resultCols,
                    rows: resultRows,
                    darkMode: true,
                  ),
                  const SizedBox(height: 12),
                ],
                UnifiedGameFeedbackBanner(
                  isCorrect: _isCorrect,
                  title: _isCorrect ? 'Query Executed Successfully!' : 'Query Needs Adjustment',
                  message: _feedbackExplanation ?? 'Check table column names and clauses.',
                  codeFix: _isCorrect ? null : scenario['solutionSql']?.toString(),
                ),
              ],
            ],
          ),
        ),
      ),
      practiceGuide: const UnifiedPracticeGuideSection(
        slug: 'sql-challenge',
        title: 'SQL Challenge',
      ),
    );
  }
}
