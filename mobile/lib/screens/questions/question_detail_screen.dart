import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../models/aeo_question_model.dart';
import '../../providers/aeo_provider.dart';
import '../../services/notification_service.dart';
import '../../widgets/banner_ad_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/loading_state_widget.dart';

class QuestionDetailScreen extends ConsumerWidget {
  final String slug;

  const QuestionDetailScreen({super.key, required this.slug});

  Future<void> _handlePracticeLink(
    BuildContext context,
    AeoPracticeLinkModel link,
  ) async {
    final target = link.to;
    if (target.startsWith('/games/')) {
      context.push(target);
      return;
    }
    if (target == '/games') {
      context.go('/games');
      return;
    }
    if (target == '/technologies' || target.startsWith('/technologies/')) {
      context.go('/explore');
      return;
    }
    final uri = Uri.parse('${AppConfig.websiteUrl}$target');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final detailAsync = ref.watch(aeoQuestionDetailProvider(slug));
    final isDark = context.isDark;
    final accentColor = isDark ? AppColors.darkPrimaryAccent : AppColors.primary;

    return Scaffold(
      backgroundColor: context.scaffoldBgColor,
      appBar: AppBar(
        title: const Text('Direct Answer'),
        centerTitle: false,
      ),
      body: detailAsync.when(
        loading: () => const LoadingStateWidget(
          message: 'Loading programming answer...',
        ),
        error: (err, _) => ErrorStateWidget(
          message: err.toString(),
          onRetry: () => ref.refresh(aeoQuestionDetailProvider(slug)),
        ),
        data: (payload) {
          final q = payload.question;
          final related = payload.relatedQuestions;

          return Column(
            children: [
              Expanded(
                child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 36),
            children: [
              // Track & Metadata row
              Wrap(
                spacing: 8,
                runSpacing: 6,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: accentColor.withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      q.track,
                      style: TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w800,
                        color: accentColor,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: context.mutedBgColor,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: context.borderColor),
                    ),
                    child: Text(
                      '${q.difficulty} · ${q.readingTimeMinutes} min read',
                      style: AppTextStyles.bodySmall.copyWith(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: context.textSecondaryColor,
                      ),
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 12),

              // Question Title (H1 equivalent)
              Text(
                q.question,
                style: AppTextStyles.displaySmall.copyWith(
                  fontSize: 23,
                  fontWeight: FontWeight.w900,
                  height: 1.22,
                  color: context.textPrimaryColor,
                ),
              ),

              const SizedBox(height: 14),

              // Direct Answer Box
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: accentColor.withValues(alpha: isDark ? 0.14 : 0.08),
                  borderRadius: BorderRadius.circular(18),
                  border: Border(
                    left: BorderSide(color: accentColor, width: 4),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'DIRECT ANSWER',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 0.8,
                        color: accentColor,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      q.directAnswer,
                      style: AppTextStyles.bodyMedium.copyWith(
                        fontSize: 14.5,
                        height: 1.55,
                        fontWeight: FontWeight.w600,
                        color: context.textPrimaryColor,
                      ),
                    ),
                  ],
                ),
              ),

              // Key Takeaways
              if (q.keyTakeaways.isNotEmpty) ...[
                const SizedBox(height: 18),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Key Takeaways',
                        style: AppTextStyles.bodyMedium.copyWith(
                          fontWeight: FontWeight.w800,
                          fontSize: 15,
                          color: context.textPrimaryColor,
                        ),
                      ),
                      const SizedBox(height: 10),
                      for (final point in q.keyTakeaways)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Padding(
                                padding: const EdgeInsets.only(top: 5),
                                child: Icon(
                                  Icons.check_circle_rounded,
                                  size: 14,
                                  color: accentColor,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  point,
                                  style: AppTextStyles.bodySmall.copyWith(
                                    fontSize: 13,
                                    height: 1.5,
                                    color: context.textSecondaryColor,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                ),
              ],

              // Detailed Explanation Sections + Comparison Tables
              for (final section in q.detailedExplanation) ...[
                const SizedBox(height: 20),
                Text(
                  section.heading,
                  style: AppTextStyles.bodyMedium.copyWith(
                    fontWeight: FontWeight.w800,
                    fontSize: 17,
                    color: context.textPrimaryColor,
                  ),
                ),
                const SizedBox(height: 8),
                for (final para in section.paragraphs)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Text(
                      para,
                      style: AppTextStyles.bodySmall.copyWith(
                        fontSize: 13.5,
                        height: 1.6,
                        color: context.textSecondaryColor,
                      ),
                    ),
                  ),
                if (section.comparisonTable != null)
                  _ComparisonTableCard(table: section.comparisonTable!),
              ],

              // Practical Example
              if (q.practicalExample != null &&
                  q.practicalExample!.isNotEmpty) ...[
                const SizedBox(height: 18),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(
                            Icons.lightbulb_outline_rounded,
                            size: 18,
                            color: AppColors.accent,
                          ),
                          const SizedBox(width: 6),
                          Text(
                            'Practical Real-World Example',
                            style: AppTextStyles.bodyMedium.copyWith(
                              fontWeight: FontWeight.w800,
                              fontSize: 15,
                              color: context.textPrimaryColor,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        q.practicalExample!,
                        style: AppTextStyles.bodySmall.copyWith(
                          fontSize: 13.5,
                          height: 1.55,
                          color: context.textSecondaryColor,
                        ),
                      ),
                    ],
                  ),
                ),
              ],

              // Code Example
              if (q.codeExample != null) ...[
                const SizedBox(height: 18),
                _CodeSnippetCard(codeExample: q.codeExample!),
              ],

              // Practice CTA
              if (q.practiceLinks.isNotEmpty) ...[
                const SizedBox(height: 22),
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: AppColors.primary,
                    borderRadius: BorderRadius.circular(22),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Practice ${q.track} on Hangbug',
                        style: AppTextStyles.bodyMedium.copyWith(
                          fontWeight: FontWeight.w800,
                          fontSize: 16,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Test your understanding immediately with quizzes and hands-on coding games.',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: Colors.white.withValues(alpha: 0.85),
                          height: 1.45,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final link in q.practiceLinks)
                            ElevatedButton.icon(
                              onPressed: () => _handlePracticeLink(context, link),
                              icon: Icon(
                                link.type == 'game'
                                    ? Icons.sports_esports_rounded
                                    : link.type == 'tutorial'
                                        ? Icons.menu_book_rounded
                                        : Icons.quiz_rounded,
                                size: 15,
                              ),
                              label: Text(
                                link.label,
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.white,
                                foregroundColor: AppColors.primary,
                                elevation: 0,
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 9,
                                ),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],

              // Related Questions
              if (related.isNotEmpty) ...[
                const SizedBox(height: 24),
                Text(
                  'Related Programming Questions',
                  style: AppTextStyles.bodyMedium.copyWith(
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                    color: context.textPrimaryColor,
                  ),
                ),
                const SizedBox(height: 10),
                for (final rel in related)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: InkWell(
                      onTap: () => context.push('/questions/${rel.slug}'),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: context.cardBgColor,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: context.borderColor),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              rel.track.toUpperCase(),
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                                color: accentColor,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              rel.question,
                              style: AppTextStyles.bodyMedium.copyWith(
                                fontWeight: FontWeight.w700,
                                fontSize: 14,
                                color: context.textPrimaryColor,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
              ],
            ],
          ),
              ),
              const BannerAdWidget(),
            ],
          );
        },
      ),
    );
  }
}

class _ComparisonTableCard extends StatelessWidget {
  final AeoComparisonTableModel table;

  const _ComparisonTableCard({required this.table});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 6, bottom: 8),
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.borderColor),
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: DataTable(
          headingRowHeight: 42,
          dataRowMinHeight: 42,
          dataRowMaxHeight: 72,
          columns: table.headers
              .map(
                (h) => DataColumn(
                  label: Text(
                    h,
                    style: AppTextStyles.bodySmall.copyWith(
                      fontWeight: FontWeight.w800,
                      color: context.textPrimaryColor,
                    ),
                  ),
                ),
              )
              .toList(),
          rows: table.rows
              .map(
                (row) => DataRow(
                  cells: List.generate(table.headers.length, (idx) {
                    final cell = idx < row.length ? row[idx] : '';
                    return DataCell(
                      ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 210),
                        child: Text(
                          cell,
                          style: AppTextStyles.bodySmall.copyWith(
                            fontSize: 12,
                            fontWeight: idx == 0 ? FontWeight.w700 : FontWeight.w400,
                            color: idx == 0
                                ? context.textPrimaryColor
                                : context.textSecondaryColor,
                          ),
                        ),
                      ),
                    );
                  }),
                ),
              )
              .toList(),
        ),
      ),
    );
  }
}

class _CodeSnippetCard extends StatelessWidget {
  final AeoCodeExampleModel codeExample;

  const _CodeSnippetCard({required this.codeExample});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Code Example: ${codeExample.title}',
          style: AppTextStyles.bodyMedium.copyWith(
            fontWeight: FontWeight.w800,
            fontSize: 16,
            color: context.textPrimaryColor,
          ),
        ),
        const SizedBox(height: 8),
        Container(
          width: double.infinity,
          decoration: BoxDecoration(
            color: const Color(0xFF0F172A),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFF1E293B)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      codeExample.language.toUpperCase(),
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: Color(0xFF34D399),
                      ),
                    ),
                    TextButton.icon(
                      onPressed: () {
                        Clipboard.setData(ClipboardData(text: codeExample.code));
                        AppNotificationService.info(
                          id: 'aeo-code-copied',
                          title: 'Copied',
                          message: 'Code snippet copied to clipboard.',
                          duration: const Duration(seconds: 2),
                        );
                      },
                      icon: const Icon(
                        Icons.copy_rounded,
                        size: 14,
                        color: Colors.white70,
                      ),
                      label: const Text(
                        'Copy',
                        style: TextStyle(fontSize: 11, color: Colors.white70),
                      ),
                    ),
                  ],
                ),
              ),
              const Divider(height: 1, color: Color(0xFF1E293B)),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.all(14),
                child: SelectableText(
                  codeExample.code,
                  style: const TextStyle(
                    fontFamily: 'monospace',
                    fontSize: 12,
                    height: 1.55,
                    color: Color(0xFFE2E8F0),
                  ),
                ),
              ),
            ],
          ),
        ),
        if (codeExample.output != null && codeExample.output!.isNotEmpty) ...[
          const SizedBox(height: 8),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: context.mutedBgColor,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: context.borderColor),
            ),
            child: Text(
              'Expected Output: ${codeExample.output!}',
              style: AppTextStyles.bodySmall.copyWith(
                fontSize: 12,
                color: context.textSecondaryColor,
              ),
            ),
          ),
        ],
      ],
    );
  }
}
