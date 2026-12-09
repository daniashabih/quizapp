import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../models/game_model.dart';
import '../../../widgets/faq_section_widget.dart';

class UnifiedGameColors {
  static const Color headerBg = Color(0xFF0C4A38);
  static const Color headerDeep = Color(0xFF003224);
  static const Color headerHover = Color(0xFF15503E);
  static const Color headerText = Color(0xFFC2FDE4);
  static const Color mintAccent = Color(0xFF99D3BA);
  static const Color mintDarkText = Color(0xFF002116);
  static const Color goldAccent = Color(0xFFF4C983);

  static const Color ideBg = Color(0xFF0C1512);
  static const Color ideHeaderBg = Color(0xFF15221D);
  static const Color ideBorder = Color(0xFF15503E);
  static const Color ideMuted = Color(0xFF7EB7A0);
  static const Color ideText = Color(0xFFE1E3E0);
  static const Color ideType = Color(0xFF8ECAE6);

  static const Color errorBg = Color(0xFFFFDAD6);
  static const Color errorText = Color(0xFF93000A);
  static const Color errorBorder = Color(0xFFBA1A1A);
  static const Color errorDarkBg = Color(0xFF65322C);
  static const Color errorSoft = Color(0xFFFFB4AB);

  static Color pageBg(bool isDark) =>
      isDark ? const Color(0xFF111412) : const Color(0xFFF8FAF6);

  static Color cardBg(bool isDark) =>
      isDark ? const Color(0xFF191C1B) : Colors.white;

  static Color mutedSurface(bool isDark) =>
      isDark ? const Color(0xFF1D201F) : const Color(0xFFF2F4F1);

  static Color outline(bool isDark) =>
      isDark ? const Color(0xFF404944) : const Color(0xFFC0C9C3);

  static Color primaryText(bool isDark) =>
      isDark ? const Color(0xFFE1E3E0) : const Color(0xFF191C1B);

  static Color secondaryText(bool isDark) =>
      isDark ? const Color(0xFFC0C9C3) : const Color(0xFF404944);

  static Color primaryBtnBg(bool isDark) =>
      isDark ? const Color(0xFF99D3BA) : const Color(0xFF003224);

  static Color primaryBtnFg(bool isDark) =>
      isDark ? const Color(0xFF003829) : Colors.white;

  static Color techBadgeBg(bool isDark) =>
      isDark ? const Color(0xFF364B42) : const Color(0xFFD0E8DC);

  static Color techBadgeText(bool isDark) =>
      isDark ? const Color(0xFFD0E8DC) : const Color(0xFF152B22);
}

IconData resolveGameIcon(String slug) {
  final clean = slug.toLowerCase().trim();
  if (clean.contains('puzzle')) return Icons.extension_rounded;
  if (clean.contains('missing') || clean.contains('complete')) {
    return Icons.code_rounded;
  }
  if (clean.contains('bug') || clean.contains('exception')) {
    return Icons.bug_report_rounded;
  }
  if (clean.contains('output')) return Icons.terminal_rounded;
  if (clean.contains('scramble')) return Icons.shuffle_rounded;
  if (clean.contains('logic')) return Icons.memory_rounded;
  if (clean.contains('sql')) return Icons.storage_rounded;
  if (clean.contains('memory')) return Icons.grid_view_rounded;
  if (clean.contains('speed-typing')) return Icons.speed_rounded;
  if (clean.contains('code-typing')) return Icons.keyboard_rounded;
  if (clean.contains('sixty')) return Icons.timer_rounded;
  if (clean.contains('error-free') || clean.contains('accuracy')) {
    return Icons.verified_user_rounded;
  }
  if (clean.contains('syntax')) return Icons.data_object_rounded;
  if (clean.contains('rain')) return Icons.grain_rounded;
  if (clean.contains('csharp')) return Icons.auto_awesome_rounded;
  return Icons.sports_esports_rounded;
}

String extensionForTech(String techOrLang, [String fallback = 'snippet.code']) {
  switch (techOrLang.toLowerCase().trim()) {
    case 'javascript':
    case 'js':
    case 'nodejs':
    case 'express':
    case 'jquery':
      return 'snippet.js';
    case 'typescript':
    case 'ts':
      return 'snippet.ts';
    case 'react':
    case 'nextjs':
      return 'Component.jsx';
    case 'python':
      return 'snippet.py';
    case 'sql':
    case 'mysql':
    case 'postgresql':
      return 'query.sql';
    case 'csharp':
    case 'c#':
      return 'Program.cs';
    case 'php':
      return 'index.php';
    case 'laravel':
      return 'Controller.php';
    case 'dart':
      return 'main.dart';
    case 'flutter':
      return 'widget.dart';
    case 'html':
    case 'html-css':
      return 'index.html';
    case 'css':
      return 'styles.css';
    default:
      return fallback;
  }
}

const Set<String> _syntaxKeywords = {
  'async', 'await', 'function', 'const', 'let', 'var', 'return', 'import', 'from',
  'export', 'default', 'for', 'foreach', 'in', 'if', 'else', 'elif', 'def', 'print',
  'while', 'do', 'switch', 'case', 'break', 'continue', 'class', 'struct', 'record',
  'interface', 'enum', 'namespace', 'public', 'private', 'protected', 'internal',
  'static', 'readonly', 'virtual', 'override', 'abstract', 'sealed', 'void', 'using',
  'new', 'try', 'catch', 'finally', 'throw', 'when', 'true', 'false', 'null',
  'undefined', 'None', 'True', 'False', 'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY',
  'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'JOIN', 'INNER', 'LEFT', 'ON', 'AS',
  'COUNT', 'SUM', 'AVG', 'INTO', 'VALUES', 'INSERT', 'UPDATE', 'DELETE', 'AND', 'OR'
};

const Set<String> _syntaxTypes = {
  'Promise', 'Array', 'Object', 'Console', 'Math', 'Convert', 'Exception',
  'Program', 'List', 'Dictionary', 'Task', 'string', 'int', 'double', 'bool', 'final'
};

List<TextSpan> highlightCodeSpans(String text) {
  if (text.isEmpty) return const [TextSpan(text: ' ')];
  final tokenRegex = RegExp(
    r'''(\/\/[^\n]*|#[^\n]*|--[^\n]*|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b)''',
  );
  final spans = <TextSpan>[];
  int lastIndex = 0;

  for (final match in tokenRegex.allMatches(text)) {
    if (match.start > lastIndex) {
      spans.add(TextSpan(
        text: text.substring(lastIndex, match.start),
        style: const TextStyle(color: UnifiedGameColors.ideText),
      ));
    }
    final token = match.group(0)!;
    Color color = UnifiedGameColors.ideText;
    FontWeight weight = FontWeight.w500;
    FontStyle style = FontStyle.normal;

    if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--')) {
      color = UnifiedGameColors.ideMuted;
      style = FontStyle.italic;
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      color = UnifiedGameColors.goldAccent;
    } else if (_syntaxKeywords.contains(token)) {
      color = UnifiedGameColors.mintAccent;
      weight = FontWeight.w700;
    } else if (_syntaxTypes.contains(token)) {
      color = UnifiedGameColors.ideType;
    } else if (RegExp(r'^\d').hasMatch(token)) {
      color = UnifiedGameColors.goldAccent;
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
      style: const TextStyle(color: UnifiedGameColors.ideText),
    ));
  }
  return spans;
}

class UnifiedGameHeader extends StatelessWidget {
  final String slug;
  final String title;
  final String description;
  final String? badge;
  final int score;
  final int bestScore;
  final bool isPaused;
  final bool isMuted;
  final bool isFavorite;
  final bool isFullscreen;
  final VoidCallback onBack;
  final VoidCallback onTogglePause;
  final VoidCallback onRestart;
  final VoidCallback? onShowInstructions;
  final VoidCallback onToggleSound;
  final VoidCallback onToggleFavorite;
  final VoidCallback onToggleFullscreen;

  const UnifiedGameHeader({
    super.key,
    required this.slug,
    required this.title,
    required this.description,
    this.badge,
    required this.score,
    required this.bestScore,
    required this.isPaused,
    required this.isMuted,
    required this.isFavorite,
    required this.isFullscreen,
    required this.onBack,
    required this.onTogglePause,
    required this.onRestart,
    this.onShowInstructions,
    required this.onToggleSound,
    required this.onToggleFavorite,
    required this.onToggleFullscreen,
  });

  Widget _circleBtn({
    required IconData icon,
    required String tooltip,
    required VoidCallback onPressed,
    Color? color,
    bool active = false,
  }) {
    return Tooltip(
      message: tooltip,
      child: Material(
        color: active ? UnifiedGameColors.headerHover : UnifiedGameColors.headerDeep,
        shape: const CircleBorder(),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: onPressed,
          child: SizedBox(
            width: 34,
            height: 34,
            child: Icon(
              icon,
              size: 17,
              color: color ?? UnifiedGameColors.headerText,
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 12),
      decoration: const BoxDecoration(
        color: UnifiedGameColors.headerBg,
        border: Border(
          bottom: BorderSide(color: UnifiedGameColors.headerDeep, width: 1.2),
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Material(
                  color: UnifiedGameColors.headerDeep,
                  borderRadius: BorderRadius.circular(999),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(999),
                    onTap: onBack,
                    child: const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 11, vertical: 6),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.arrow_back_rounded, size: 15, color: Colors.white),
                          SizedBox(width: 5),
                          Text(
                            'All Games',
                            style: TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                              color: Colors.white,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const Spacer(),
                Wrap(
                  spacing: 6,
                  children: [
                    _circleBtn(
                      icon: isPaused ? Icons.play_arrow_rounded : Icons.pause_rounded,
                      tooltip: isPaused ? 'Resume Game' : 'Pause Game',
                      color: isPaused ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerText,
                      active: isPaused,
                      onPressed: onTogglePause,
                    ),
                    _circleBtn(
                      icon: Icons.refresh_rounded,
                      tooltip: 'Restart Game',
                      onPressed: onRestart,
                    ),
                    if (onShowInstructions != null)
                      _circleBtn(
                        icon: Icons.info_outline_rounded,
                        tooltip: 'How to Play',
                        onPressed: onShowInstructions!,
                      ),
                    _circleBtn(
                      icon: isMuted ? Icons.volume_off_rounded : Icons.volume_up_rounded,
                      tooltip: isMuted ? 'Unmute Sound' : 'Mute Sound',
                      color: isMuted ? UnifiedGameColors.goldAccent : UnifiedGameColors.headerText,
                      active: isMuted,
                      onPressed: onToggleSound,
                    ),
                    _circleBtn(
                      icon: isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                      tooltip: 'Favorite',
                      color: isFavorite ? UnifiedGameColors.errorSoft : UnifiedGameColors.headerText,
                      active: isFavorite,
                      onPressed: onToggleFavorite,
                    ),
                    _circleBtn(
                      icon: isFullscreen ? Icons.fullscreen_exit_rounded : Icons.fullscreen_rounded,
                      tooltip: isFullscreen ? 'Exit Fullscreen' : 'Fullscreen',
                      active: isFullscreen,
                      onPressed: onToggleFullscreen,
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: Icon(
                    resolveGameIcon(slug),
                    color: UnifiedGameColors.headerDeep,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 4,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Text(
                            title,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: Colors.white,
                            ),
                          ),
                          if (badge != null && badge!.isNotEmpty)
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                color: UnifiedGameColors.mintAccent,
                                borderRadius: BorderRadius.circular(999),
                              ),
                              child: Text(
                                badge!,
                                style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: UnifiedGameColors.mintDarkText,
                                ),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(
                        description,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UnifiedGameColors.headerText,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(child: _scoreBox('SCORE', '$score', UnifiedGameColors.mintAccent)),
                const SizedBox(width: 8),
                Expanded(child: _scoreBox('BEST', '$bestScore', UnifiedGameColors.goldAccent)),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _scoreBox(String label, String val, Color valueColor) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: UnifiedGameColors.headerDeep,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.4,
              color: UnifiedGameColors.headerText,
            ),
          ),
          Text(
            val,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              fontFamily: 'monospace',
              color: valueColor,
            ),
          ),
        ],
      ),
    );
  }
}

class UnifiedGameFilterBar extends StatelessWidget {
  final List<TechnologyModel> technologies;
  final String selectedTechnology;
  final String selectedDifficulty;
  final ValueChanged<String> onTechnologyChanged;
  final ValueChanged<String> onDifficultyChanged;

  static const List<String> difficulties = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

  const UnifiedGameFilterBar({
    super.key,
    required this.technologies,
    required this.selectedTechnology,
    required this.selectedDifficulty,
    required this.onTechnologyChanged,
    required this.onDifficultyChanged,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = UnifiedGameColors.cardBg(isDark);
    final outlineColor = UnifiedGameColors.outline(isDark);
    final secondaryText = UnifiedGameColors.secondaryText(isDark);
    final primaryBtnBg = UnifiedGameColors.primaryBtnBg(isDark);
    final primaryBtnFg = UnifiedGameColors.primaryBtnFg(isDark);

    final activeTechName = technologies
            .where((t) => t.slug == selectedTechnology)
            .firstOrNull
            ?.name ??
        (selectedTechnology == 'all'
            ? 'All Technologies'
            : selectedTechnology.toUpperCase());

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
      decoration: BoxDecoration(
        color: cardBg,
        border: Border(bottom: BorderSide(color: outlineColor)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.layers_outlined, size: 16, color: secondaryText),
              const SizedBox(width: 6),
              Text(
                'Technology',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: secondaryText,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: PopupMenuButton<String>(
                  initialValue: selectedTechnology,
                  onSelected: onTechnologyChanged,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
                    decoration: BoxDecoration(
                      color: UnifiedGameColors.mutedSurface(isDark),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: outlineColor),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            activeTechName,
                            style: TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w600,
                              color: UnifiedGameColors.primaryText(isDark),
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        Icon(Icons.keyboard_arrow_down_rounded, size: 18, color: secondaryText),
                      ],
                    ),
                  ),
                  itemBuilder: (ctx) => [
                    const PopupMenuItem(
                      value: 'all',
                      child: Text('All Technologies'),
                    ),
                    ...technologies.map((t) => PopupMenuItem(
                          value: t.slug,
                          child: Text(t.name),
                        )),
                  ],
                ),
              ),
              if (selectedTechnology != 'all') ...[
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                  decoration: BoxDecoration(
                    color: UnifiedGameColors.techBadgeBg(isDark),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    selectedTechnology.toUpperCase(),
                    style: TextStyle(
                      fontSize: 10.5,
                      fontFamily: 'monospace',
                      fontWeight: FontWeight.w700,
                      color: UnifiedGameColors.techBadgeText(isDark),
                    ),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                Text(
                  'Difficulty',
                  style: TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: secondaryText,
                  ),
                ),
                const SizedBox(width: 8),
                ...difficulties.map((diff) {
                  final isSelected = selectedDifficulty == diff;
                  return Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(999),
                      onTap: () => onDifficultyChanged(diff),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 6),
                        decoration: BoxDecoration(
                          color: isSelected ? primaryBtnBg : cardBg,
                          borderRadius: BorderRadius.circular(999),
                          border: Border.all(
                            color: isSelected ? primaryBtnBg : outlineColor,
                          ),
                        ),
                        child: Text(
                          diff,
                          style: TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: isSelected ? primaryBtnFg : secondaryText,
                          ),
                        ),
                      ),
                    ),
                  );
                }),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class GameMetricChip {
  final String label;
  final String value;
  final Color? valueColor;

  const GameMetricChip({
    required this.label,
    required this.value,
    this.valueColor,
  });
}

class UnifiedChallengeInfoCard extends StatefulWidget {
  final int challengeNumber;
  final int totalChallenges;
  final String technologyLabel;
  final String difficultyLabel;
  final int? pointsReward;
  final int streak;
  final String title;
  final String description;
  final String progressLabel;
  final double progressValue;
  final String scoreLabel;
  final List<GameMetricChip> metrics;
  final Widget? extraControls;
  final String? hint;

  const UnifiedChallengeInfoCard({
    super.key,
    required this.challengeNumber,
    required this.totalChallenges,
    required this.technologyLabel,
    required this.difficultyLabel,
    this.pointsReward,
    this.streak = 0,
    required this.title,
    required this.description,
    this.progressLabel = 'Challenge',
    required this.progressValue,
    required this.scoreLabel,
    this.metrics = const [],
    this.extraControls,
    this.hint,
  });

  @override
  State<UnifiedChallengeInfoCard> createState() => _UnifiedChallengeInfoCardState();
}

class _UnifiedChallengeInfoCardState extends State<UnifiedChallengeInfoCard> {
  bool _showHint = false;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = UnifiedGameColors.cardBg(isDark);
    final outlineColor = UnifiedGameColors.outline(isDark);
    final secondaryText = UnifiedGameColors.secondaryText(isDark);
    final primaryBtnBg = UnifiedGameColors.primaryBtnBg(isDark);

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: cardBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: outlineColor),
        boxShadow: [
          BoxShadow(
            color: UnifiedGameColors.headerDeep.withValues(alpha: isDark ? 0.12 : 0.05),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(
                      '#${widget.challengeNumber.toString().padLeft(2, '0')}',
                      style: TextStyle(
                        fontSize: 11.5,
                        fontFamily: 'monospace',
                        fontWeight: FontWeight.w700,
                        color: secondaryText,
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.techBadgeBg(isDark),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        widget.technologyLabel,
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: UnifiedGameColors.techBadgeText(isDark),
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.mutedSurface(isDark),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: outlineColor),
                      ),
                      child: Text(
                        widget.difficultyLabel,
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w600,
                          color: secondaryText,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (widget.streak >= 2) ...[
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.goldAccent.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.local_fire_department_rounded,
                            size: 13,
                            color: isDark ? UnifiedGameColors.goldAccent : const Color(0xFF8C5E00),
                          ),
                          const SizedBox(width: 2),
                          Text(
                            '${widget.streak}x',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: isDark ? UnifiedGameColors.goldAccent : const Color(0xFF8C5E00),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 6),
                  ],
                  if (widget.pointsReward != null)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: UnifiedGameColors.mutedSurface(isDark),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: outlineColor),
                      ),
                      child: Text(
                        '+${widget.pointsReward} pts',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          fontFamily: 'monospace',
                          color: isDark ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerDeep,
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            widget.title,
            style: TextStyle(
              fontSize: 17.5,
              fontWeight: FontWeight.w800,
              color: UnifiedGameColors.primaryText(isDark),
              height: 1.25,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            widget.description,
            style: TextStyle(
              fontSize: 12.5,
              color: secondaryText,
              height: 1.4,
            ),
          ),
          if (widget.metrics.isNotEmpty) ...[
            const SizedBox(height: 12),
            Row(
              children: widget.metrics.map((m) {
                return Expanded(
                  child: Container(
                    margin: EdgeInsets.only(right: m == widget.metrics.last ? 0 : 8),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    decoration: BoxDecoration(
                      color: UnifiedGameColors.mutedSurface(isDark),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: outlineColor),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          m.label.toUpperCase(),
                          style: TextStyle(
                            fontSize: 9.5,
                            fontWeight: FontWeight.w700,
                            color: secondaryText,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          m.value,
                          style: TextStyle(
                            fontSize: 13,
                            fontFamily: 'monospace',
                            fontWeight: FontWeight.w800,
                            color: m.valueColor ??
                                (isDark ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerDeep),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
          const SizedBox(height: 12),
          if (widget.extraControls != null) ...[
            widget.extraControls!,
            const SizedBox(height: 10),
          ],
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '${widget.progressLabel} ${widget.challengeNumber} / ${widget.totalChallenges}',
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w600,
                  color: secondaryText,
                ),
              ),
              Text(
                widget.scoreLabel,
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  fontFamily: 'monospace',
                  color: isDark ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerDeep,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(99),
            child: LinearProgressIndicator(
              value: widget.progressValue.clamp(0.0, 1.0),
              minHeight: 6,
              backgroundColor: isDark ? const Color(0xFF282B29) : const Color(0xFFE7E9E5),
              valueColor: AlwaysStoppedAnimation<Color>(primaryBtnBg),
            ),
          ),
          if (widget.hint != null && widget.hint!.trim().isNotEmpty) ...[
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                OutlinedButton.icon(
                  onPressed: () => setState(() => _showHint = !_showHint),
                  icon: Icon(
                    Icons.lightbulb_outline_rounded,
                    size: 15,
                    color: isDark ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerDeep,
                  ),
                  label: Text(
                    _showHint ? 'Hide Hint' : 'Need a Hint?',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: UnifiedGameColors.primaryText(isDark),
                    ),
                  ),
                  style: OutlinedButton.styleFrom(
                    backgroundColor: UnifiedGameColors.mutedSurface(isDark),
                    side: BorderSide(color: outlineColor),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(9)),
                  ),
                ),
                Text(
                  'No point penalty',
                  style: TextStyle(fontSize: 11, color: secondaryText),
                ),
              ],
            ),
            if (_showHint) ...[
              const SizedBox(height: 8),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(11),
                decoration: BoxDecoration(
                  color: UnifiedGameColors.techBadgeBg(isDark),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  widget.hint!,
                  style: TextStyle(
                    fontSize: 12,
                    height: 1.4,
                    color: UnifiedGameColors.techBadgeText(isDark),
                  ),
                ),
              ),
            ],
          ],
        ],
      ),
    );
  }
}

class UnifiedDarkCodeWindow extends StatelessWidget {
  final String fileName;
  final String techLabel;
  final String modeLabel;
  final Widget child;
  final Widget? controlsSlot;
  final Widget? footerSlot;

  const UnifiedDarkCodeWindow({
    super.key,
    required this.fileName,
    required this.techLabel,
    required this.modeLabel,
    required this.child,
    this.controlsSlot,
    this.footerSlot,
  });

  Widget _dot(Color c) => Container(
        width: 9,
        height: 9,
        decoration: BoxDecoration(color: c, shape: BoxShape.circle),
      );

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final outlineColor = UnifiedGameColors.outline(isDark);

    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        color: UnifiedGameColors.cardBg(isDark),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: outlineColor),
        boxShadow: [
          BoxShadow(
            color: UnifiedGameColors.headerDeep.withValues(alpha: isDark ? 0.14 : 0.06),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(15),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              color: UnifiedGameColors.ideBg,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                    decoration: const BoxDecoration(
                      color: UnifiedGameColors.ideHeaderBg,
                      border: Border(bottom: BorderSide(color: UnifiedGameColors.ideBorder)),
                    ),
                    child: Row(
                      children: [
                        _dot(UnifiedGameColors.errorBg),
                        const SizedBox(width: 5),
                        _dot(UnifiedGameColors.goldAccent),
                        const SizedBox(width: 5),
                        _dot(UnifiedGameColors.mintAccent),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: UnifiedGameColors.ideBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '$fileName · $techLabel',
                              style: const TextStyle(
                                fontSize: 11,
                                fontFamily: 'monospace',
                                color: UnifiedGameColors.ideText,
                              ),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(
                            color: UnifiedGameColors.headerHover,
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            modeLabel,
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                              color: UnifiedGameColors.mintAccent,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  child,
                ],
              ),
            ),
            if (controlsSlot != null) controlsSlot!,
            if (footerSlot != null) footerSlot!,
          ],
        ),
      ),
    );
  }
}

class UnifiedGameFeedbackBanner extends StatelessWidget {
  final bool isCorrect;
  final String title;
  final String message;
  final String? codeFix;
  final String? actionLabel;
  final VoidCallback? onAction;

  const UnifiedGameFeedbackBanner({
    super.key,
    required this.isCorrect,
    required this.title,
    required this.message,
    this.codeFix,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(14, 0, 14, 14),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isCorrect ? UnifiedGameColors.headerHover : UnifiedGameColors.errorBg,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: isCorrect ? UnifiedGameColors.mintAccent : UnifiedGameColors.errorBorder,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                isCorrect ? Icons.check_circle_rounded : Icons.error_rounded,
                size: 18,
                color: isCorrect ? UnifiedGameColors.mintAccent : UnifiedGameColors.errorBorder,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: isCorrect ? Colors.white : UnifiedGameColors.errorText,
                  ),
                ),
              ),
              if (actionLabel != null && onAction != null)
                TextButton(
                  onPressed: onAction,
                  style: TextButton.styleFrom(
                    backgroundColor: UnifiedGameColors.errorText,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    minimumSize: Size.zero,
                  ),
                  child: Text(
                    actionLabel!,
                    style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                  ),
                ),
            ],
          ),
          if (message.isNotEmpty) ...[
            const SizedBox(height: 4),
            Text(
              message,
              style: TextStyle(
                fontSize: 11.5,
                height: 1.45,
                color: isCorrect
                    ? Colors.white.withValues(alpha: 0.92)
                    : UnifiedGameColors.errorText,
              ),
            ),
          ],
          if (codeFix != null && codeFix!.isNotEmpty) ...[
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(9),
              decoration: BoxDecoration(
                color: UnifiedGameColors.ideBg,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: UnifiedGameColors.ideBorder),
              ),
              child: Text(
                codeFix!,
                style: const TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 11.5,
                  color: UnifiedGameColors.mintAccent,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class UnifiedGameActionFooter extends StatelessWidget {
  final String helperText;
  final VoidCallback? onReset;
  final String resetLabel;
  final bool resetEnabled;
  final VoidCallback? onPrimary;
  final String? primaryLabel;
  final IconData primaryIcon;
  final bool isNext;

  const UnifiedGameActionFooter({
    super.key,
    required this.helperText,
    this.onReset,
    this.resetLabel = 'Reset',
    this.resetEnabled = true,
    this.onPrimary,
    this.primaryLabel,
    this.primaryIcon = Icons.check_rounded,
    this.isNext = false,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final outlineColor = UnifiedGameColors.outline(isDark);
    final secondaryText = UnifiedGameColors.secondaryText(isDark);
    final primaryBtnBg = UnifiedGameColors.primaryBtnBg(isDark);
    final primaryBtnFg = UnifiedGameColors.primaryBtnFg(isDark);

    return Container(
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
      decoration: BoxDecoration(
        color: UnifiedGameColors.cardBg(isDark),
        border: Border(top: BorderSide(color: outlineColor)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            helperText,
            style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w500, color: secondaryText),
          ),
          if (onReset != null || (onPrimary != null && primaryLabel != null)) ...[
            const SizedBox(height: 10),
            Row(
              children: [
                if (onReset != null) ...[
                  Expanded(
                    flex: 2,
                    child: OutlinedButton(
                      onPressed: resetEnabled ? onReset : null,
                      style: OutlinedButton.styleFrom(
                        foregroundColor: UnifiedGameColors.primaryText(isDark),
                        side: BorderSide(color: outlineColor),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      ),
                      child: Text(
                        resetLabel,
                        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12.5),
                      ),
                    ),
                  ),
                  if (primaryLabel != null) const SizedBox(width: 10),
                ],
                if (primaryLabel != null)
                  Expanded(
                    flex: 3,
                    child: ElevatedButton.icon(
                      onPressed: onPrimary,
                      icon: Icon(isNext ? Icons.arrow_forward_rounded : primaryIcon, size: 17),
                      label: Text(
                        primaryLabel!,
                        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12.5),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: primaryBtnBg,
                        foregroundColor: primaryBtnFg,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class UnifiedPracticeGuideSection extends StatelessWidget {
  final String slug;
  final String title;

  const UnifiedPracticeGuideSection({
    super.key,
    required this.slug,
    required this.title,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = UnifiedGameColors.cardBg(isDark);
    final outlineColor = UnifiedGameColors.outline(isDark);
    final secondaryText = UnifiedGameColors.secondaryText(isDark);
    final accentIconColor = isDark ? UnifiedGameColors.mintAccent : UnifiedGameColors.headerDeep;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          decoration: BoxDecoration(
            color: cardBg,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: outlineColor),
          ),
          child: Theme(
            data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
            child: ExpansionTile(
              tilePadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
              childrenPadding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
              leading: Icon(Icons.help_outline_rounded, size: 20, color: accentIconColor),
              title: Text(
                'Practice Guide & Quick Answers',
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: UnifiedGameColors.primaryText(isDark),
                ),
              ),
              subtitle: Text(
                'How gameplay and verification work',
                style: TextStyle(fontSize: 11.5, color: secondaryText),
              ),
              children: [
                FaqSectionWidget(
                  pageKey: slug,
                  title: '$title — Quick Answers',
                  mintStyle: false,
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(
              'Related Tracks',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: secondaryText),
            ),
            ActionChip(
              avatar: Icon(Icons.quiz_outlined, size: 16, color: accentIconColor),
              label: const Text('All Tech Quizzes'),
              backgroundColor: cardBg,
              side: BorderSide(color: outlineColor),
              labelStyle: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: UnifiedGameColors.primaryText(isDark),
              ),
              onPressed: () => context.go('/explore'),
            ),
            ActionChip(
              avatar: Icon(Icons.menu_book_outlined, size: 16, color: accentIconColor),
              label: const Text('Developer Guides'),
              backgroundColor: cardBg,
              side: BorderSide(color: outlineColor),
              labelStyle: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: UnifiedGameColors.primaryText(isDark),
              ),
              onPressed: () => context.push('/questions'),
            ),
            ActionChip(
              avatar: Icon(Icons.leaderboard_outlined, size: 16, color: accentIconColor),
              label: const Text('Global Leaderboard'),
              backgroundColor: cardBg,
              side: BorderSide(color: outlineColor),
              labelStyle: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: UnifiedGameColors.primaryText(isDark),
              ),
              onPressed: () => context.push('/leaderboard'),
            ),
          ],
        ),
      ],
    );
  }
}

class UnifiedResponsiveGameLayout extends StatelessWidget {
  final Widget infoCard;
  final Widget workspace;
  final Widget? practiceGuide;

  const UnifiedResponsiveGameLayout({
    super.key,
    required this.infoCard,
    required this.workspace,
    this.practiceGuide,
  });

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth >= 840) {
          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                flex: 4,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    infoCard,
                    if (practiceGuide != null) ...[
                      const SizedBox(height: 14),
                      practiceGuide!,
                    ],
                  ],
                ),
              ),
              const SizedBox(width: 20),
              Expanded(
                flex: 6,
                child: workspace,
              ),
            ],
          );
        }

        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            infoCard,
            const SizedBox(height: 14),
            workspace,
            if (practiceGuide != null) ...[
              const SizedBox(height: 14),
              practiceGuide!,
            ],
          ],
        );
      },
    );
  }
}
