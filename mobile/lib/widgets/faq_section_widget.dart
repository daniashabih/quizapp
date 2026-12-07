import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../core/constants/app_colors.dart';
import '../core/constants/app_text_styles.dart';
import '../providers/aeo_provider.dart';

class FaqSectionWidget extends ConsumerWidget {
  final String pageKey;
  final String title;
  final String? subtitle;
  final bool showQuestionsHubAction;
  final bool mintStyle;

  const FaqSectionWidget({
    super.key,
    required this.pageKey,
    this.title = 'Frequently Asked Questions',
    this.subtitle,
    this.showQuestionsHubAction = true,
    this.mintStyle = false,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final faqsAsync = ref.watch(aeoFaqsProvider(pageKey));

    return faqsAsync.maybeWhen(
      data: (faqs) {
        if (faqs.isEmpty) return const SizedBox.shrink();
        final isDark = context.isDark;
        final accentColor = isDark ? AppColors.darkPrimaryAccent : AppColors.primary;
        final containerColor = mintStyle
            ? (isDark ? const Color(0xFF122620) : const Color(0xFFECF7F2))
            : context.cardBgColor;
        final containerBorder = mintStyle
            ? accentColor.withValues(alpha: isDark ? 0.28 : 0.14)
            : context.borderColor;
        const mintIcons = [
          Icons.auto_awesome_rounded,
          Icons.code_rounded,
          Icons.check_circle_outline_rounded,
          Icons.help_outline_rounded,
        ];

        return Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: containerColor,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: containerBorder),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.help_outline_rounded, size: 17, color: accentColor),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      title,
                      style: AppTextStyles.bodyMedium.copyWith(
                        fontWeight: FontWeight.w800,
                        fontSize: 15,
                        color: context.textPrimaryColor,
                      ),
                    ),
                  ),
                ],
              ),
              if (subtitle != null && subtitle!.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text(
                  subtitle!,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: context.textSecondaryColor,
                    height: 1.4,
                  ),
                ),
              ],
              const SizedBox(height: 12),
              for (int i = 0; i < faqs.length; i++) ...[
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: mintStyle
                        ? (isDark ? context.cardBgColor : Colors.white)
                        : context.mutedBgColor.withValues(alpha: 0.65),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: mintStyle
                          ? accentColor.withValues(alpha: 0.15)
                          : context.borderColor.withValues(alpha: 0.7),
                    ),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (mintStyle) ...[
                        Container(
                          width: 30,
                          height: 30,
                          margin: const EdgeInsets.only(right: 10, top: 1),
                          decoration: BoxDecoration(
                            color: isDark
                                ? accentColor.withValues(alpha: 0.15)
                                : const Color(0xFFE4F4EC),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Icon(
                            mintIcons[i % mintIcons.length],
                            size: 16,
                            color: accentColor,
                          ),
                        ),
                      ],
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              faqs[i].question,
                              style: AppTextStyles.bodySmall.copyWith(
                                fontWeight: FontWeight.w700,
                                fontSize: 13,
                                color: context.textPrimaryColor,
                              ),
                            ),
                            const SizedBox(height: 5),
                            Text(
                              faqs[i].answer,
                              style: AppTextStyles.bodySmall.copyWith(
                                fontSize: 12,
                                height: 1.5,
                                color: context.textSecondaryColor,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                if (i < faqs.length - 1) const SizedBox(height: 10),
              ],
              if (showQuestionsHubAction) ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: () => context.push('/questions'),
                    icon: const Icon(Icons.menu_book_rounded, size: 16),
                    label: const Text('Browse All Programming Q&A Guides'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: accentColor,
                      side: BorderSide(color: accentColor.withValues(alpha: 0.5)),
                      padding: const EdgeInsets.symmetric(vertical: 11),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        );
      },
      orElse: () => const SizedBox.shrink(),
    );
  }
}
