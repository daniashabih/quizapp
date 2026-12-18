import 'dart:developer' as developer;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/config/app_config.dart';
import '../core/constants/app_colors.dart';
import '../providers/core_providers.dart';
import '../models/category_model.dart';

final _footerFeaturedTutorialsProvider = FutureProvider<List<_FooterLink>>((
  ref,
) async {
  try {
    final response = await ref
        .read(apiClientProvider)
        .get('/blog', queryParameters: {'page': 1, 'limit': 4});
    final data = response.data;
    if (data is! Map || data['success'] != true || data['articles'] is! List) {
      throw StateError('The published tutorial response was invalid.');
    }

    final links = <_FooterLink>[];
    for (final article in data['articles'] as List) {
      if (article is Map &&
          article['slug'] is String &&
          article['title'] is String &&
          (article['slug'] as String).isNotEmpty &&
          (article['title'] as String).isNotEmpty) {
        links.add(
          _FooterLink(article['title'] as String, '/blog/${article['slug']}'),
        );
      }
      if (links.length == 4) break;
    }
    return links;
  } catch (error, stackTrace) {
    developer.log(
      'Unable to load published footer tutorials: $error',
      name: 'LearningFooter',
      error: error,
      stackTrace: stackTrace,
    );
    rethrow;
  }
});

class LearningFooter extends ConsumerWidget {
  final List<CategoryModel> categories;

  const LearningFooter({super.key, required this.categories});

  static const _featuredTechnologyPaths = {
    '/technologies/html',
    '/technologies/css',
    '/technologies/javascript',
    '/technologies/react',
    '/technologies/python',
    '/technologies/php',
    '/technologies/laravel',
    '/technologies/mysql',
    '/technologies/mongodb',
    '/technologies/dart',
    '/technologies/agile-devops',
  };

  static const _technologyLinks = <_FooterLink>[
    _FooterLink('HTML', '/technologies/html', ['html', 'html & css']),
    _FooterLink('CSS', '/technologies/css', ['css', 'html & css']),
    _FooterLink('JavaScript', '/technologies/javascript', [
      'javascript',
      'php, xml json, laravel, mysql, javascript',
    ]),
    _FooterLink('TypeScript', '/technologies/typescript', ['typescript', 'ts']),
    _FooterLink('React.js', '/technologies/react', ['react', 'react.js']),
    _FooterLink('Next.js', '/technologies/nextjs', [
      'next.js',
      'nextjs',
      'next js',
    ]),
    _FooterLink('Angular', '/technologies/angular', ['angular', 'angularjs']),
    _FooterLink('Vue.js', '/technologies/vue', ['vue', 'vue.js', 'vuejs']),
    _FooterLink('Tailwind CSS', '/technologies/tailwindcss', [
      'tailwind css',
      'tailwindcss',
      'tailwind',
    ]),
    _FooterLink('Bootstrap', '/technologies/bootstrap', ['bootstrap']),
    _FooterLink('Python', '/technologies/python', ['python']),
    _FooterLink('Django', '/technologies/django', ['django']),
    _FooterLink('PHP', '/technologies/php', [
      'php',
      'php, xml json, laravel, mysql, javascript',
    ]),
    _FooterLink('Laravel', '/technologies/laravel', [
      'laravel',
      'php, xml json, laravel, mysql, javascript',
    ]),
    _FooterLink('WordPress', '/technologies/wordpress', [
      'wordpress',
      'word press',
    ]),
    _FooterLink('MySQL', '/technologies/mysql', [
      'mysql',
      'php, xml json, laravel, mysql, javascript',
    ]),
    _FooterLink('SQL', '/technologies/sql', ['sql']),
    _FooterLink('SQL Server', '/technologies/sql-server', ['sql server']),
    _FooterLink('MongoDB', '/technologies/mongodb', ['mongodb', 'mongo db']),
    _FooterLink('Flutter', '/technologies/flutter', ['flutter']),
    _FooterLink('Dart', '/technologies/dart', ['dart']),
    _FooterLink('Agile & DevOps', '/technologies/agile-devops', [
      'agile & devops',
      'agile and devops',
    ]),
    _FooterLink('Azure Cloud', '/technologies/azure', [
      'azure',
      'microsoft azure',
    ]),
    _FooterLink('SEO', '/technologies/seo', ['seo']),
    _FooterLink('Material UI', '/technologies/material-ui', [
      'material ui',
      'materialui',
      'mui',
    ]),
    _FooterLink('Node.js & Express', '/technologies/nodejs', [
      'express js and node js',
      'express js & node js',
      'node.js',
      'nodejs',
    ]),
    _FooterLink('Excel', '/technologies/excel', ['excel', 'microsoft excel']),
    _FooterLink('Power BI', '/technologies/power-bi', ['power bi', 'powerbi']),
    _FooterLink('Docker', '/technologies/docker', ['docker']),
    _FooterLink('Git', '/technologies/git', ['git']),
    _FooterLink('GitHub', '/technologies/github', ['github']),
    _FooterLink(
      'Fundamentals & OOP',
      '/technologies/programming-fundamentals',
      ['programming fundamentals', 'programming logic', 'oop', 'dsa'],
    ),
  ];

  String _normalize(String value) => value
      .trim()
      .toLowerCase()
      .replaceAll(' and ', ' & ')
      .replaceAll(RegExp(r'\s+'), ' ');

  List<_FooterLink> get _availableTechnologyLinks {
    final activeNames = categories
        .where((category) => category.isEnabled && category.questionCount > 0)
        .map((category) => _normalize(category.name))
        .toSet();
    return _technologyLinks
        .where(
          (link) =>
              _featuredTechnologyPaths.contains(link.path) &&
              link.matchers.any(
                (matcher) => activeNames.contains(_normalize(matcher)),
              ),
        )
        .toList();
  }

  Future<void> _openLink(BuildContext context, String path) async {
    if (path == '/legal/about' ||
        path == '/legal/privacy' ||
        path == '/legal/terms' ||
        path == '/legal/contact' ||
        path == '/questions' ||
        path.startsWith('/questions/')) {
      context.push(path);
      return;
    }

    final uri = (path.startsWith('mailto:') ||
            path.startsWith('http://') ||
            path.startsWith('https://'))
        ? Uri.parse(path)
        : Uri.parse('${AppConfig.websiteUrl}$path');
    final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Unable to open this Hangbug link.')),
      );
    }
  }

  Widget _linkGroup(
    BuildContext context,
    String title,
    List<_FooterLink> links, {
    List<_FooterLink> featuredLinks = const [],
    bool featuredLoading = false,
    bool featuredError = false,
  }) {
    final color = context.isDarkMode
        ? AppColors.darkTextSecondary
        : AppColors.textSecondary;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Theme(
          data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
          child: ExpansionTile(
            tilePadding: EdgeInsets.zero,
            childrenPadding: EdgeInsets.zero,
            visualDensity: const VisualDensity(vertical: -3),
            title: Text(
              title,
              style: TextStyle(
                color: context.textPrimaryColor,
                fontSize: 13,
                fontWeight: FontWeight.w700,
              ),
            ),
            children: [
              Wrap(
                spacing: 4,
                runSpacing: 0,
                children: [
                  for (final link in links)
                    TextButton(
                      onPressed: () => _openLink(context, link.path),
                      style: TextButton.styleFrom(
                        foregroundColor: color,
                        minimumSize: const Size(44, 40),
                        padding: const EdgeInsets.symmetric(horizontal: 8),
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                        alignment: Alignment.centerLeft,
                      ),
                      child: Text(
                        link.label,
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                ],
              ),
              if (featuredLinks.isNotEmpty || featuredLoading || featuredError)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Featured Tutorials',
                        style: TextStyle(
                          color: context.textPrimaryColor,
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      if (featuredLinks.isNotEmpty)
                        Wrap(
                          spacing: 4,
                          runSpacing: 0,
                          children: [
                            for (final link in featuredLinks)
                              TextButton(
                                onPressed: () => _openLink(context, link.path),
                                style: TextButton.styleFrom(
                                  foregroundColor: color,
                                  minimumSize: const Size(44, 40),
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                  ),
                                  tapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                  alignment: Alignment.centerLeft,
                                ),
                                child: Text(
                                  link.label,
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ),
                          ],
                        ),
                      if (featuredLoading)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 8),
                          child: SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                        ),
                      if (featuredError)
                        Text(
                          'Featured tutorials are unavailable. Browse all tutorials instead.',
                          style: TextStyle(color: color, fontSize: 12),
                        ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final borderColor = context.borderColor;
    final mutedColor = context.isDarkMode
        ? AppColors.darkTextSecondary
        : AppColors.textSecondary;
    final year = DateTime.now().year;
    final featuredTutorials = ref.watch(_footerFeaturedTutorialsProvider);
    final techLinks = <_FooterLink>[
      const _FooterLink('All Technologies', '/technologies'),
      ..._availableTechnologyLinks,
    ];
    final learnLinks = <_FooterLink>[
      const _FooterLink('Programming Q&A', '/questions'),
      const _FooterLink('All Tutorials', '/blog'),
      const _FooterLink('Coding Games', '/games'),
      const _FooterLink('Developer Challenges', '/games/code-puzzle'),
      const _FooterLink('Global Leaderboard', '/leaderboard'),
    ];
    final companyLinks = const <_FooterLink>[
      _FooterLink('About Hangbug', '/legal/about'),
      _FooterLink('Editorial Guidelines', '/editorial-guidelines'),
      _FooterLink('Contact Support', '/legal/contact'),
      _FooterLink('Privacy Policy', '/legal/privacy'),
      _FooterLink('Terms of Service', '/legal/terms'),
      _FooterLink('Delete Account', '/delete-account'),
    ];

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 24),
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 16),
      decoration: BoxDecoration(
        color: context.cardBgColor,
        border: Border(top: BorderSide(color: borderColor)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Image.asset(
            context.brandCompactLogoAsset,
            height: 28,
            fit: BoxFit.contain,
          ),
          const SizedBox(height: 10),
          Text(
            'Programming quizzes, coding practice, and developer games for learners.',
            style: TextStyle(color: mutedColor, height: 1.4, fontSize: 12),
          ),
          const SizedBox(height: 6),
          Text(
            'Learn. Practice. Challenge Yourself.',
            style: TextStyle(
              color: context.textPrimaryColor,
              fontSize: 11,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: [
              _SocialPillButton(
                icon: Icons.share_outlined,
                label: 'LinkedIn',
                onTap: () => _openLink(
                  context,
                  'https://www.linkedin.com/sharing/share-offsite/?url=${Uri.encodeComponent(AppConfig.websiteUrl)}',
                ),
              ),
              _SocialPillButton(
                icon: Icons.alternate_email_rounded,
                label: 'Share on X',
                onTap: () => _openLink(
                  context,
                  'https://twitter.com/intent/tweet?url=${Uri.encodeComponent(AppConfig.websiteUrl)}',
                ),
              ),
              _SocialPillButton(
                icon: Icons.mail_outline_rounded,
                label: 'Email Support',
                onTap: () => _openLink(context, 'mailto:${AppConfig.supportEmail}'),
              ),
            ],
          ),
          const SizedBox(height: 10),
          _linkGroup(context, 'Explore Technologies', techLinks),
          _linkGroup(
            context,
            'Learn & Practice',
            learnLinks,
            featuredLinks: featuredTutorials.maybeWhen(
              data: (links) => links,
              orElse: () => const [],
            ),
            featuredLoading: featuredTutorials.isLoading,
            featuredError: featuredTutorials.hasError,
          ),
          _linkGroup(context, 'Company & Support', companyLinks),
          const SizedBox(height: 6),
          Divider(color: borderColor, height: 1),
          const SizedBox(height: 6),
          Wrap(
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: 8,
            runSpacing: 0,
            children: [
              Text(
                '© $year Hangbug. All rights reserved.',
                style: TextStyle(color: mutedColor, fontSize: 11),
              ),
              for (final link in const [
                _FooterLink('Privacy Policy', '/legal/privacy'),
                _FooterLink('Terms of Service', '/legal/terms'),
                _FooterLink('Contact Support', '/legal/contact'),
              ])
                TextButton(
                  onPressed: () => _openLink(context, link.path),
                  style: TextButton.styleFrom(
                    foregroundColor: context.brandAccentColor,
                    minimumSize: const Size(44, 36),
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  child: Text(link.label, style: const TextStyle(fontSize: 11)),
                ),
              TextButton.icon(
                onPressed: () =>
                    _openLink(context, 'mailto:${AppConfig.supportEmail}'),
                icon: const Icon(Icons.mail_outline_rounded, size: 14),
                label: Text(
                  AppConfig.supportEmail,
                  style: const TextStyle(fontSize: 11),
                ),
                style: TextButton.styleFrom(
                  foregroundColor: context.brandAccentColor,
                  minimumSize: const Size(44, 36),
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SocialPillButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _SocialPillButton({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return OutlinedButton.icon(
      onPressed: onTap,
      icon: Icon(icon, size: 14),
      label: Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
      style: OutlinedButton.styleFrom(
        foregroundColor: context.textPrimaryColor,
        side: BorderSide(color: context.borderColor),
        minimumSize: const Size(44, 34),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }
}

class _FooterLink {
  final String label;
  final String path;
  final List<String> matchers;

  const _FooterLink(this.label, this.path, [this.matchers = const []]);
}
