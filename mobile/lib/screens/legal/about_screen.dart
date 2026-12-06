import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_strings.dart';
import '../../core/constants/app_text_styles.dart';
import '../../core/constants/brand_knowledge_base.dart';

class AboutScreen extends StatelessWidget {
  const AboutScreen({super.key});

  Future<void> _openUrl(BuildContext context, String rawUrl) async {
    final uri = Uri.parse(rawUrl);
    final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Unable to open external link.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('About Hangbug')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 620),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Image.asset(
                        context.brandCompactLogoAsset,
                        height: 30,
                        fit: BoxFit.contain,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        BrandKnowledgeBase.officialTitle,
                        style: AppTextStyles.displaySmall.copyWith(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          height: 1.3,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        AppStrings.brandCategory,
                        style: AppTextStyles.labelBold.copyWith(
                          color: context.brandAccentColor,
                          fontSize: 12.5,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        BrandKnowledgeBase.brandDescription,
                        style: AppTextStyles.bodyMedium.copyWith(
                          color: context.textSecondaryColor,
                          height: 1.55,
                          fontSize: 13,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        BrandKnowledgeBase.disambiguation,
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textSecondaryColor,
                          height: 1.5,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Platform Quick Facts',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 10),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      children: [
                        for (int i = 0;
                            i < BrandKnowledgeBase.platformFacts.length;
                            i++) ...[
                          if (i > 0) const Divider(height: 18),
                          _FactRow(
                            label: BrandKnowledgeBase.platformFacts[i].label,
                            value: BrandKnowledgeBase.platformFacts[i].value,
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Topic-Based Learning Resources',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 10),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        for (int i = 0;
                            i < BrandKnowledgeBase.topicResources.length;
                            i++) ...[
                          if (i > 0) const Divider(height: 18),
                          _CapabilityBullet(
                            title: BrandKnowledgeBase.topicResources[i].title,
                            description:
                                '${BrandKnowledgeBase.topicResources[i].summary} ${BrandKnowledgeBase.topicResources[i].availabilityNote}',
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Editorial Guidelines & Content Trust',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 10),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Authored by: ${BrandKnowledgeBase.defaultAuthor}',
                          style: AppTextStyles.labelBold.copyWith(fontSize: 13),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          BrandKnowledgeBase.editorialReviewSummary,
                          style: AppTextStyles.bodySmall.copyWith(
                            color: context.textSecondaryColor,
                            height: 1.5,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          BrandKnowledgeBase.certificateScopeNote,
                          style: AppTextStyles.bodySmall.copyWith(
                            color: context.textSecondaryColor,
                            height: 1.5,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Last updated: ${BrandKnowledgeBase.lastUpdatedLabel}',
                          style: AppTextStyles.bodySmall.copyWith(
                            color: context.textSecondaryColor,
                            fontSize: 11.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Frequently Asked Questions',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 10),
                const Card(
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    children: [
                      ExpansionTile(
                        title: Text(
                          'How do Hangbug score-based certificates work?',
                          style: TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
                        children: [
                          Text(
                            BrandKnowledgeBase.certificateScopeNote,
                            style: TextStyle(fontSize: 12.5, height: 1.5),
                          ),
                        ],
                      ),
                      Divider(height: 1),
                      ExpansionTile(
                        title: Text(
                          'Does my progress sync between web and Android?',
                          style: TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
                        children: [
                          Text(
                            'Yes. Signing in with your Hangbug account synchronizes saved quiz sessions, completed scores, certificates, and leaderboard standings across https://www.hangbug.com/ and the Android app.',
                            style: TextStyle(fontSize: 12.5, height: 1.5),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ActionChip(
                      avatar: const Icon(Icons.public, size: 16),
                      label: const Text('Visit hangbug.com'),
                      onPressed: () =>
                          _openUrl(context, '${AppConfig.websiteUrl}/'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.menu_book_outlined, size: 16),
                      label: const Text('Study Guides'),
                      onPressed: () =>
                          _openUrl(context, '${AppConfig.websiteUrl}/blog'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.email_outlined, size: 16),
                      label: const Text('Contact Support'),
                      onPressed: () => context.push('/legal/contact'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.privacy_tip_outlined, size: 16),
                      label: const Text('Privacy Policy'),
                      onPressed: () => context.push('/legal/privacy'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.description_outlined, size: 16),
                      label: const Text('Terms of Service'),
                      onPressed: () => context.push('/legal/terms'),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _FactRow extends StatelessWidget {
  final String label;
  final String value;

  const _FactRow({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 118,
          child: Text(
            label,
            style: AppTextStyles.labelBold.copyWith(fontSize: 12.5),
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Text(
            value,
            style: AppTextStyles.bodySmall.copyWith(
              color: context.textSecondaryColor,
              fontSize: 12.5,
              height: 1.4,
            ),
          ),
        ),
      ],
    );
  }
}

class _CapabilityBullet extends StatelessWidget {
  final String title;
  final String description;

  const _CapabilityBullet({
    required this.title,
    required this.description,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: AppTextStyles.labelBold.copyWith(fontSize: 13.5),
        ),
        const SizedBox(height: 4),
        Text(
          description,
          style: AppTextStyles.bodySmall.copyWith(
            color: context.textSecondaryColor,
            height: 1.45,
          ),
        ),
      ],
    );
  }
}
