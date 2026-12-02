import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/constants/app_colors.dart';
import '../core/constants/app_text_styles.dart';
import '../data/technology_guides.dart';

class TechnologyGuideSheet extends StatelessWidget {
  final TechnologyGuide guide;

  const TechnologyGuideSheet({super.key, required this.guide});

  static Future<void> show(BuildContext context, TechnologyGuide guide) {
    return showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => TechnologyGuideSheet(guide: guide),
    );
  }

  Future<void> _openReference(BuildContext context, String url) async {
    final opened = await launchUrl(
      Uri.parse(url),
      mode: LaunchMode.externalApplication,
    );
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Unable to open documentation link.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return DraggableScrollableSheet(
      initialChildSize: 0.85,
      minChildSize: 0.5,
      maxChildSize: 0.95,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: BoxDecoration(
            color: context.scaffoldBgColor,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(26)),
          ),
          child: Column(
            children: [
              const SizedBox(height: 10),
              Container(
                width: 42,
                height: 4,
                decoration: BoxDecoration(
                  color: context.borderColor,
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 12, 10),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${guide.name} Study Guide',
                            style: AppTextStyles.displaySmall.copyWith(
                              fontSize: 19,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${guide.category} · Updated ${guide.lastUpdated}',
                            style: AppTextStyles.bodySmall.copyWith(
                              color: context.textSecondaryColor,
                              fontSize: 11.5,
                            ),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close_rounded),
                      onPressed: () => Navigator.of(context).pop(),
                      tooltip: 'Close guide',
                    ),
                  ],
                ),
              ),
              Divider(height: 1, color: context.borderColor),
              Expanded(
                child: ListView(
                  controller: scrollController,
                  padding: const EdgeInsets.all(20),
                  children: [
                    _SectionTitle('What is ${guide.name}?'),
                    const SizedBox(height: 6),
                    Text(
                      guide.introduction,
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: context.textSecondaryColor,
                        height: 1.5,
                        fontSize: 13,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: context.cardBgColor,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: context.borderColor),
                      ),
                      child: Text(
                        guide.whatItIs,
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textPrimaryColor,
                          height: 1.45,
                          fontSize: 12.5,
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),
                    _SectionTitle('What ${guide.name} Is Used For'),
                    const SizedBox(height: 6),
                    for (final useCase in guide.whatItIsUsedFor)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '• ',
                              style: TextStyle(
                                color: context.brandAccentColor,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            Expanded(
                              child: Text(
                                useCase,
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: context.textSecondaryColor,
                                  height: 1.45,
                                  fontSize: 12.5,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    const SizedBox(height: 18),
                    _SectionTitle('Important Concepts'),
                    const SizedBox(height: 8),
                    for (final concept in guide.importantConcepts)
                      Container(
                        margin: const EdgeInsets.only(bottom: 10),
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
                              concept.concept,
                              style: AppTextStyles.labelBold.copyWith(
                                fontSize: 13.5,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              concept.definition,
                              style: AppTextStyles.bodySmall.copyWith(
                                color: context.textSecondaryColor,
                                height: 1.45,
                                fontSize: 12.5,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: context.mutedBgColor,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text(
                                concept.example,
                                style: AppTextStyles.mono.copyWith(
                                  fontSize: 11,
                                  color: context.textPrimaryColor,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    const SizedBox(height: 14),
                    _SectionTitle('Learning Objectives'),
                    const SizedBox(height: 6),
                    for (final obj in guide.learningObjectives)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(
                              Icons.check_circle_outline_rounded,
                              size: 16,
                              color: context.brandAccentColor,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                obj,
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: context.textSecondaryColor,
                                  height: 1.45,
                                  fontSize: 12.5,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    const SizedBox(height: 16),
                    _SectionTitle('Common Questions & Answers'),
                    const SizedBox(height: 8),
                    Card(
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        children: [
                          for (int i = 0; i < guide.commonQuestions.length; i++) ...[
                            if (i > 0) const Divider(height: 1),
                            ExpansionTile(
                              title: Text(
                                guide.commonQuestions[i].question,
                                style: const TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              childrenPadding:
                                  const EdgeInsets.fromLTRB(16, 0, 16, 14),
                              children: [
                                Text(
                                  guide.commonQuestions[i].answer,
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    height: 1.5,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    _SectionTitle('Quiz & Assessment Information'),
                    const SizedBox(height: 6),
                    Text(
                      guide.quizInfo,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: context.textSecondaryColor,
                        height: 1.5,
                        fontSize: 12.5,
                      ),
                    ),
                    if (guide.references.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      _SectionTitle('Official Documentation References'),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final ref in guide.references)
                            ActionChip(
                              avatar: const Icon(Icons.open_in_new, size: 15),
                              label: Text('${ref.title} (${ref.publisher})'),
                              onPressed: () => _openReference(context, ref.url),
                            ),
                        ],
                      ),
                    ],
                    const SizedBox(height: 24),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String text;
  const _SectionTitle(this.text);

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: AppTextStyles.displaySmall.copyWith(
        fontSize: 15.5,
        fontWeight: FontWeight.w800,
      ),
    );
  }
}
