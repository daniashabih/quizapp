import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:hangbug/widgets/tech_logo_widget.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_strings.dart';
import '../../core/constants/app_text_styles.dart';
import '../../core/utils/date_formatter.dart';
import '../../models/category_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/core_providers.dart';
import '../../providers/dashboard_provider.dart';
import '../../providers/game_provider.dart';
import '../../widgets/animated_theme_toggle.dart';
import '../../widgets/banner_ad_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/faq_section_widget.dart';
import '../../widgets/learning_footer.dart';
import '../../widgets/loading_state_widget.dart';

class _BlogPreviewItem {
  final String slug;
  final String title;
  final String category;
  final String excerpt;
  final int readingTimeMinutes;

  const _BlogPreviewItem({
    required this.slug,
    required this.title,
    required this.category,
    required this.excerpt,
    required this.readingTimeMinutes,
  });
}

final _homeBlogPreviewProvider = FutureProvider.autoDispose<List<_BlogPreviewItem>>((
  ref,
) async {
  try {
    final response = await ref
        .read(apiClientProvider)
        .get('/blog', queryParameters: {'page': 1, 'limit': 3});
    final data = response.data;
    if (data is! Map || data['success'] != true || data['articles'] is! List) {
      return const [];
    }
    final items = <_BlogPreviewItem>[];
    for (final raw in data['articles'] as List) {
      if (raw is Map &&
          raw['slug'] is String &&
          raw['title'] is String &&
          (raw['slug'] as String).isNotEmpty &&
          (raw['title'] as String).isNotEmpty) {
        items.add(
          _BlogPreviewItem(
            slug: raw['slug'] as String,
            title: raw['title'] as String,
            category: raw['category']?.toString() ?? 'Guide',
            excerpt: raw['excerpt']?.toString() ?? '',
            readingTimeMinutes: int.tryParse(raw['readingTimeMinutes']?.toString() ?? '8') ?? 8,
          ),
        );
      }
      if (items.length == 3) break;
    }
    return items;
  } catch (_) {
    return const [];
  }
});

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  Future<void> _openBlogArticle(BuildContext context, String slug) async {
    final uri = Uri.parse('${AppConfig.websiteUrl}/blog/$slug');
    final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Unable to open article in browser.')),
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dashboardAsync = ref.watch(userDashboardProvider);
    final categoriesAsync = ref.watch(categoriesProvider);
    final gamesAsync = ref.watch(gamesListProvider);
    final blogAsync = ref.watch(_homeBlogPreviewProvider);
    final authState = ref.watch(authProvider);
    final user = authState.user;
    final isDark = context.isDarkMode;

    final xpPoints = dashboardAsync.maybeWhen(
      data: (d) => d.stats.xp,
      orElse: () => 0,
    );

    final activeCategories = categoriesAsync.maybeWhen(
      data: (list) => list
          .where((c) => c.isEnabled && c.questionCount > 0)
          .toList(),
      orElse: () => const <CategoryModel>[],
    );

    return Scaffold(
      backgroundColor: context.scaffoldBgColor,
      appBar: AppBar(
        titleSpacing: 16,
        title: Image.asset(
          context.brandCompactLogoAsset,
          height: 30,
          fit: BoxFit.contain,
        ),
        actions: [
          GestureDetector(
            onTap: () => context.go('/profile'),
            child: Container(
              height: 36,
              padding: const EdgeInsets.only(left: 10, right: 3),
              decoration: BoxDecoration(
                color: isDark ? AppColors.primaryLight : AppColors.primary,
                borderRadius: BorderRadius.circular(22),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.primary.withValues(
                      alpha: isDark ? 0.35 : 0.18,
                    ),
                    blurRadius: 10,
                    offset: const Offset(0, 3),
                  ),
                ],
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 18,
                    height: 18,
                    decoration: const BoxDecoration(
                      color: AppColors.accent,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.stars_rounded,
                      size: 13,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    '$xpPoints XP',
                    style: AppTextStyles.labelBold.copyWith(
                      color: Colors.white,
                      fontSize: 11.5,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    width: 30,
                    height: 30,
                    decoration: BoxDecoration(
                      color: context.cardBgColor,
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: Colors.white.withValues(alpha: 0.85),
                        width: 1.5,
                      ),
                    ),
                    child: Center(
                      child: Text(
                        user?.initials ?? 'U',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: isDark ? AppColors.accent : AppColors.primary,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(width: 6),
          const AnimatedThemeToggleButton(
            iconSize: 18,
            circular: true,
          ),
          const SizedBox(width: 6),
          Container(
            width: 36,
            height: 36,
            margin: const EdgeInsets.only(right: 14),
            decoration: BoxDecoration(
              color: context.cardBgColor,
              shape: BoxShape.circle,
              border: Border.all(color: context.borderColor),
            ),
            child: IconButton(
              padding: EdgeInsets.zero,
              icon: const Icon(Icons.refresh_rounded, size: 18),
              onPressed: () {
                ref.invalidate(userDashboardProvider);
                ref.invalidate(categoriesProvider);
                ref.invalidate(gamesListProvider);
                ref.invalidate(top5LeaderboardProvider);
              },
              tooltip: 'Refresh Dashboard',
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: dashboardAsync.when(
              loading: () => const LoadingStateWidget(
                message: 'Loading live dashboard...',
              ),
              error: (err, _) => ErrorStateWidget(
                message: err.toString(),
                onRetry: () => ref.refresh(userDashboardProvider),
              ),
              data: (dashboard) {
                final stats = dashboard.stats;
                final recentAttempts = dashboard.recentAttempts;
                final techProgress = dashboard.technologyProgress;

                return RefreshIndicator(
                  color: context.brandAccentColor,
                  onRefresh: () async {
                    ref.invalidate(categoriesProvider);
                    ref.invalidate(gamesListProvider);
                    ref.invalidate(top5LeaderboardProvider);
                    return ref.refresh(userDashboardProvider.future);
                  },
                  child: SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16.0,
                      vertical: 12.0,
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // 1. Minimal SaaS Hero Card with Workspace Photography
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: context.cardBgColor,
                            borderRadius: BorderRadius.circular(24),
                            border: Border.all(color: context.borderColor),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(
                                  alpha: isDark ? 0.28 : 0.05,
                                ),
                                blurRadius: 18,
                                offset: const Offset(0, 8),
                              ),
                            ],
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 5,
                                ),
                                decoration: BoxDecoration(
                                  color: context.mutedBgColor,
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(color: context.borderColor),
                                ),
                                child: Text(
                                  'PROGRAMMING EDUCATION & CODING PRACTICE',
                                  style: AppTextStyles.labelBold.copyWith(
                                    fontSize: 9.5,
                                    letterSpacing: 0.7,
                                    color: context.textSecondaryColor,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 12),
                              Text(
                                'Learn. Practice.\nChallenge Yourself.',
                                style: AppTextStyles.displayLarge.copyWith(
                                  fontSize: 27,
                                  height: 1.12,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: -0.6,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                'Hangbug turns what you read into what you can do. Build your programming skills through interactive quizzes, coding games, and practical challenges.',
                                style: AppTextStyles.bodySmall.copyWith(
                                  fontSize: 13,
                                  height: 1.45,
                                  color: context.textSecondaryColor,
                                ),
                              ),
                              const SizedBox(height: 14),
                              Row(
                                children: [
                                  Expanded(
                                    child: Semantics(
                                      button: true,
                                      label: 'Start',
                                      child: ElevatedButton.icon(
                                        onPressed: () => context.go('/explore'),
                                        icon: const Icon(Icons.arrow_forward_rounded, size: 16),
                                        label: const Text(
                                          'Explore Tech',
                                          style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
                                        ),
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: isDark ? AppColors.primaryLight : AppColors.primary,
                                          foregroundColor: Colors.white,
                                          padding: const EdgeInsets.symmetric(vertical: 12),
                                          shape: RoundedRectangleBorder(
                                            borderRadius: BorderRadius.circular(12),
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: OutlinedButton(
                                      onPressed: () => context.go('/games'),
                                      style: OutlinedButton.styleFrom(
                                        foregroundColor: context.textPrimaryColor,
                                        side: BorderSide(color: context.borderColor),
                                        padding: const EdgeInsets.symmetric(vertical: 12),
                                        shape: RoundedRectangleBorder(
                                          borderRadius: BorderRadius.circular(12),
                                        ),
                                      ),
                                      child: const Text(
                                        'Start Practicing',
                                        style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Wrap(
                                spacing: 8,
                                runSpacing: 6,
                                children: [
                                  _HeroHighlightChip(
                                    icon: Icons.menu_book_rounded,
                                    label: 'Interactive Quizzes',
                                  ),
                                  _HeroHighlightChip(
                                    icon: Icons.sports_esports_rounded,
                                    label: 'Coding Games',
                                  ),
                                  _HeroHighlightChip(
                                    icon: Icons.workspace_premium_rounded,
                                    label: 'Skill Certificates',
                                  ),
                                ],
                              ),
                              const SizedBox(height: 14),
                              ClipRRect(
                                borderRadius: BorderRadius.circular(18),
                                child: Image.asset(
                                  'assets/images/hero-workspace.jpg',
                                  width: double.infinity,
                                  height: 184,
                                  fit: BoxFit.cover,
                                ),
                              ),
                              const SizedBox(height: 12),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                                decoration: BoxDecoration(
                                  color: context.mutedBgColor,
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(color: context.borderColor),
                                ),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        '${user?.name ?? 'Developer'} · Lvl ${stats.level} · ${stats.averageScore}% Avg',
                                        style: AppTextStyles.bodySmall.copyWith(
                                          fontWeight: FontWeight.w700,
                                          color: context.textPrimaryColor,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                      decoration: BoxDecoration(
                                        color: AppColors.accent.withValues(alpha: 0.18),
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: Row(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          const Icon(Icons.local_fire_department_rounded, size: 13, color: AppColors.accent),
                                          const SizedBox(width: 3),
                                          Text(
                                            '${stats.streak}d',
                                            style: const TextStyle(
                                              fontSize: 11,
                                              fontWeight: FontWeight.w800,
                                              color: AppColors.accent,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),

                        const SizedBox(height: 22),

                        // 2. Performance Overview
                        _SectionHeader(
                          title: 'Your Performance',
                          badgeText: 'Rank #${stats.rank}',
                        ),
                        const SizedBox(height: 12),
                        GridView.count(
                          crossAxisCount: 2,
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          mainAxisSpacing: 12,
                          crossAxisSpacing: 12,
                          childAspectRatio: 1.55,
                          children: [
                            _buildStatCard(
                              context: context,
                              icon: Icons.assignment_outlined,
                              label: 'Quizzes Taken',
                              value: '${stats.totalQuizzes}',
                              color: context.brandAccentColor,
                            ),
                            _buildStatCard(
                              context: context,
                              icon: Icons.percent_rounded,
                              label: 'Average Score',
                              value: '${stats.averageScore}%',
                              color: isDark ? const Color(0xFF6EE7B7) : AppColors.secondary,
                            ),
                            _buildStatCard(
                              context: context,
                              icon: Icons.workspace_premium_outlined,
                              label: 'Certificates',
                              value: '${stats.certificates}',
                              color: AppColors.accent,
                            ),
                            _buildStatCard(
                              context: context,
                              icon: Icons.check_circle_outline_rounded,
                              label: 'Passed Quizzes',
                              value: '${stats.passedQuizzes}',
                              color: context.successColor,
                            ),
                          ],
                        ),

                        const SizedBox(height: 24),

                        // 3. Technologies & Live Quizzes (Real DB Question Counts)
                        _SectionHeader(
                          title: 'Technologies & Quizzes',
                          actionText: 'See All',
                          onAction: () => context.go('/explore'),
                        ),
                        const SizedBox(height: 12),
                        if (activeCategories.isNotEmpty)
                          GridView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: activeCategories.length > 6 ? 6 : activeCategories.length,
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              mainAxisSpacing: 12,
                              crossAxisSpacing: 12,
                              childAspectRatio: 1.05,
                            ),
                            itemBuilder: (context, index) {
                              final cat = activeCategories[index];
                              return InkWell(
                                onTap: () => context.go('/explore'),
                                borderRadius: BorderRadius.circular(18),
                                child: Container(
                                  padding: const EdgeInsets.all(14),
                                  decoration: BoxDecoration(
                                    color: context.cardBgColor,
                                    borderRadius: BorderRadius.circular(18),
                                    border: Border.all(color: context.borderColor),
                                  ),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          TechLogoWidget(
                                            name: cat.name,
                                            size: 40,
                                            borderRadius: 12,
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                            decoration: BoxDecoration(
                                              color: context.mutedBgColor,
                                              borderRadius: BorderRadius.circular(10),
                                            ),
                                            child: Text(
                                              '${cat.questionCount} Qs',
                                              style: TextStyle(
                                                fontSize: 10.5,
                                                fontWeight: FontWeight.w700,
                                                color: context.brandAccentColor,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                      Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            cat.name,
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            style: AppTextStyles.bodyMedium.copyWith(
                                              fontWeight: FontWeight.w700,
                                              fontSize: 13.5,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            'Start Quiz →',
                                            style: TextStyle(
                                              fontSize: 11,
                                              fontWeight: FontWeight.w600,
                                              color: context.brandAccentColor,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          )
                        else
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: context.cardBgColor,
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(color: context.borderColor),
                            ),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Expanded(
                                  child: Text(
                                    'Browse all active programming tracks and start a quiz.',
                                    style: TextStyle(fontSize: 12.5),
                                  ),
                                ),
                                TextButton(
                                  onPressed: () => context.go('/explore'),
                                  child: const Text('Explore'),
                                ),
                              ],
                            ),
                          ),

                        const SizedBox(height: 24),

                        // 4. Coding Games Carousel
                        _SectionHeader(
                          title: 'Coding & Typing Games',
                          actionText: 'Explore Hub',
                          onAction: () => context.go('/games'),
                        ),
                        const SizedBox(height: 12),
                        gamesAsync.when(
                          loading: () => const SizedBox(
                            height: 120,
                            child: Center(child: CircularProgressIndicator(strokeWidth: 2)),
                          ),
                          error: (_, __) => const SizedBox.shrink(),
                          data: (games) {
                            final published = games.where((g) => g.isPublished).take(6).toList();
                            if (published.isEmpty) return const SizedBox.shrink();
                            return SizedBox(
                              height: 156,
                              child: ListView.separated(
                                scrollDirection: Axis.horizontal,
                                itemCount: published.length,
                                separatorBuilder: (_, __) => const SizedBox(width: 12),
                                itemBuilder: (context, index) {
                                  final game = published[index];
                                  return InkWell(
                                    onTap: () => context.push('/games/${game.slug}'),
                                    borderRadius: BorderRadius.circular(18),
                                    child: Container(
                                      width: 224,
                                      padding: const EdgeInsets.all(14),
                                      decoration: BoxDecoration(
                                        color: context.cardBgColor,
                                        borderRadius: BorderRadius.circular(18),
                                        border: Border.all(color: context.borderColor),
                                      ),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Row(
                                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                            children: [
                                              Container(
                                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                                decoration: BoxDecoration(
                                                  color: context.gameBadgeBgColor,
                                                  borderRadius: BorderRadius.circular(8),
                                                ),
                                                child: Text(
                                                  game.category,
                                                  style: TextStyle(
                                                    fontSize: 10,
                                                    fontWeight: FontWeight.w700,
                                                    color: context.gameBadgeTextColor,
                                                  ),
                                                ),
                                              ),
                                              Text(
                                                game.difficulty,
                                                style: TextStyle(
                                                  fontSize: 10,
                                                  color: context.textSecondaryColor,
                                                ),
                                              ),
                                            ],
                                          ),
                                          Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                game.title,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: AppTextStyles.bodyMedium.copyWith(
                                                  fontWeight: FontWeight.w700,
                                                  fontSize: 14,
                                                ),
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                game.description,
                                                maxLines: 2,
                                                overflow: TextOverflow.ellipsis,
                                                style: AppTextStyles.bodySmall.copyWith(
                                                  fontSize: 11,
                                                  color: context.textSecondaryColor,
                                                ),
                                              ),
                                            ],
                                          ),
                                          Text(
                                            'Play Game →',
                                            style: TextStyle(
                                              fontSize: 11.5,
                                              fontWeight: FontWeight.w700,
                                              color: context.brandAccentColor,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  );
                                },
                              ),
                            );
                          },
                        ),

                        const SizedBox(height: 24),

                        // 5. How Hangbug Works (3 Steps)
                        const _SectionHeader(title: 'How Hangbug Works'),
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: context.cardBgColor,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: context.borderColor),
                          ),
                          child: const Column(
                            children: [
                              _HowStepRow(
                                step: '01',
                                title: 'Choose Your Technology',
                                subtitle: 'Select from HTML, CSS, JavaScript, Python, SQL, Dart, and more.',
                              ),
                              Divider(height: 20),
                              _HowStepRow(
                                step: '02',
                                title: 'Practice Through Quizzes & Games',
                                subtitle: 'Test concepts with instant feedback and hands-on coding challenges.',
                              ),
                              Divider(height: 20),
                              _HowStepRow(
                                step: '03',
                                title: 'Improve Your Skills & Earn Certificates',
                                subtitle: 'Score 80%+ on supported tracks to unlock verifiable certificates.',
                              ),
                            ],
                          ),
                        ),

                        const SizedBox(height: 24),

                        // 6. Technology Progress (when user has attempts)
                        if (techProgress.isNotEmpty) ...[
                          _SectionHeader(
                            title: 'Technology Progress',
                            actionText: 'See All',
                            onAction: () => context.go('/explore'),
                          ),
                          const SizedBox(height: 12),
                          ListView.separated(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: techProgress.length,
                            separatorBuilder: (context, index) => const SizedBox(height: 10),
                            itemBuilder: (context, index) {
                              final tech = techProgress[index];
                              final isHighMastery = tech.bestScore >= 80;
                              return Container(
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  color: context.cardBgColor,
                                  borderRadius: BorderRadius.circular(18),
                                  border: Border.all(color: context.borderColor),
                                ),
                                child: Row(
                                  children: [
                                    TechLogoWidget(
                                      name: tech.category,
                                      size: 42,
                                      borderRadius: 12,
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            tech.category,
                                            style: AppTextStyles.bodyMedium.copyWith(
                                              fontWeight: FontWeight.w700,
                                              fontSize: 13.5,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            '${tech.attempts} attempt(s) · Pass rate: ${tech.passRate}%',
                                            style: AppTextStyles.bodySmall.copyWith(
                                              fontSize: 11,
                                              color: context.textSecondaryColor,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                                      decoration: BoxDecoration(
                                        color: isHighMastery
                                            ? context.successBgColor
                                            : (isDark ? AppColors.primaryLight : AppColors.primary),
                                        borderRadius: BorderRadius.circular(16),
                                      ),
                                      child: Text(
                                        'Best: ${tech.bestScore}%',
                                        style: AppTextStyles.labelBold.copyWith(
                                          color: isHighMastery ? context.successColor : Colors.white,
                                          fontSize: 11,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              );
                            },
                          ),
                          const SizedBox(height: 24),
                        ],

                        // 7. Leaderboard (Top 5 Live Database Standings)
                        _buildLeaderboardSection(context, ref, isDark),
                        const SizedBox(height: 24),

                        // 8. Certificates Preview Card
                        _SectionHeader(
                          title: 'Skill Certificates',
                          actionText: 'My Certificates',
                          onAction: () => context.go('/certificates'),
                        ),
                        const SizedBox(height: 12),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: context.cardBgColor,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: AppColors.primary.withValues(alpha: isDark ? 0.45 : 0.25),
                              width: 1.5,
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: AppColors.accentLight,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: const Text(
                                      '80%+ PASSING SCORE',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w800,
                                        color: AppColors.primary,
                                      ),
                                    ),
                                  ),
                                  const Icon(Icons.qr_code_2_rounded, size: 28, color: AppColors.accent),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Text(
                                'Earn Verified Completion Certificates',
                                style: AppTextStyles.displaySmall.copyWith(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                'Pass supported technology quizzes with 80% or higher to generate a certificate with a unique HB-CERT verification ID and QR code.',
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: context.textSecondaryColor,
                                  fontSize: 12,
                                ),
                              ),
                              const SizedBox(height: 12),
                              SizedBox(
                                width: double.infinity,
                                child: OutlinedButton(
                                  onPressed: () => context.go('/certificates'),
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: context.brandAccentColor,
                                    side: BorderSide(color: context.borderColor),
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                  ),
                                  child: const Text(
                                    'View Earned & Available Certificates',
                                    style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),

                        const SizedBox(height: 24),

                        // 9. Recent Sessions
                        _SectionHeader(
                          title: 'Recent Sessions',
                          badgeText: recentAttempts.isNotEmpty ? '${recentAttempts.length} Total' : null,
                        ),
                        const SizedBox(height: 12),
                        if (recentAttempts.isEmpty)
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(20),
                            decoration: BoxDecoration(
                              color: context.cardBgColor,
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(color: context.borderColor),
                            ),
                            child: Column(
                              children: [
                                Icon(Icons.quiz_outlined, size: 28, color: context.textSecondaryColor),
                                const SizedBox(height: 8),
                                Text(
                                  'No quiz attempts yet',
                                  style: AppTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.w700),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  'Take your first session to start tracking progress.',
                                  style: AppTextStyles.bodySmall.copyWith(
                                    fontSize: 11.5,
                                    color: context.textSecondaryColor,
                                  ),
                                  textAlign: TextAlign.center,
                                ),
                              ],
                            ),
                          )
                        else
                          ListView.separated(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: recentAttempts.length > 5 ? 5 : recentAttempts.length,
                            separatorBuilder: (context, index) => const SizedBox(height: 10),
                            itemBuilder: (context, index) {
                              final attempt = recentAttempts[index];
                              final isPassed = attempt.isPassed;
                              return Container(
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  color: context.cardBgColor,
                                  borderRadius: BorderRadius.circular(18),
                                  border: Border.all(color: context.borderColor),
                                ),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 40,
                                      height: 40,
                                      decoration: BoxDecoration(
                                        color: isPassed ? context.successBgColor : context.errorBgColor,
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: Icon(
                                        isPassed ? Icons.check_circle_rounded : Icons.cancel_rounded,
                                        color: isPassed ? context.successColor : context.errorColor,
                                        size: 20,
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            '${attempt.category} (Session ${attempt.session})',
                                            style: AppTextStyles.bodyMedium.copyWith(
                                              fontWeight: FontWeight.w700,
                                              fontSize: 13.5,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            'Score: ${attempt.score}/${attempt.total} · ${DateFormatter.timeAgo(attempt.createdAt)}',
                                            style: AppTextStyles.bodySmall.copyWith(
                                              fontSize: 11,
                                              color: context.textSecondaryColor,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                                      decoration: BoxDecoration(
                                        color: isPassed ? context.successBgColor : context.errorBgColor,
                                        borderRadius: BorderRadius.circular(14),
                                      ),
                                      child: Text(
                                        '${attempt.percentage.round()}%',
                                        style: AppTextStyles.labelBold.copyWith(
                                          color: isPassed ? context.successColor : context.errorColor,
                                          fontSize: 12,
                                          fontWeight: FontWeight.w800,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              );
                            },
                          ),

                        // 10. Blog Articles Preview
                        blogAsync.when(
                          loading: () => const SizedBox.shrink(),
                          error: (_, __) => const SizedBox.shrink(),
                          data: (articles) {
                            if (articles.isEmpty) return const SizedBox.shrink();
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const SizedBox(height: 24),
                                _SectionHeader(
                                  title: 'Latest Developer Guides',
                                  actionText: 'All Articles',
                                  onAction: () => _openBlogArticle(context, ''),
                                ),
                                const SizedBox(height: 12),
                                ListView.separated(
                                  shrinkWrap: true,
                                  physics: const NeverScrollableScrollPhysics(),
                                  itemCount: articles.length,
                                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                                  itemBuilder: (context, index) {
                                    final article = articles[index];
                                    return InkWell(
                                      onTap: () => _openBlogArticle(context, article.slug),
                                      borderRadius: BorderRadius.circular(18),
                                      child: Container(
                                        padding: const EdgeInsets.all(14),
                                        decoration: BoxDecoration(
                                          color: context.cardBgColor,
                                          borderRadius: BorderRadius.circular(18),
                                          border: Border.all(color: context.borderColor),
                                        ),
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                              children: [
                                                Text(
                                                  article.category,
                                                  style: TextStyle(
                                                    fontSize: 11,
                                                    fontWeight: FontWeight.w700,
                                                    color: context.brandAccentColor,
                                                  ),
                                                ),
                                                Text(
                                                  '${article.readingTimeMinutes} min read',
                                                  style: TextStyle(
                                                    fontSize: 10.5,
                                                    color: context.textSecondaryColor,
                                                  ),
                                                ),
                                              ],
                                            ),
                                            const SizedBox(height: 6),
                                            Text(
                                              article.title,
                                              style: AppTextStyles.bodyMedium.copyWith(
                                                fontWeight: FontWeight.w700,
                                                fontSize: 13.5,
                                              ),
                                            ),
                                            if (article.excerpt.isNotEmpty) ...[
                                              const SizedBox(height: 4),
                                              Text(
                                                article.excerpt,
                                                maxLines: 2,
                                                overflow: TextOverflow.ellipsis,
                                                style: AppTextStyles.bodySmall.copyWith(
                                                  fontSize: 11.5,
                                                  color: context.textSecondaryColor,
                                                ),
                                              ),
                                            ],
                                          ],
                                        ),
                                      ),
                                    );
                                  },
                                ),
                              ],
                            );
                          },
                        ),

                        const SizedBox(height: 22),

                        // 11. Direct Answers & Platform FAQs (AEO)
                        const FaqSectionWidget(
                          pageKey: 'home',
                          title: 'Quick Answers & FAQs',
                          subtitle:
                              'Explore direct answers to common programming questions and how Hangbug quizzes & certificates work.',
                        ),

                        // 12. Unified Learning Footer
                        LearningFooter(categories: activeCategories),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          const BannerAdWidget(),
        ],
      ),
    );
  }

  Widget _buildLeaderboardSection(
    BuildContext context,
    WidgetRef ref,
    bool isDark,
  ) {
    final top5Async = ref.watch(top5LeaderboardProvider);
    final auth = ref.watch(authProvider);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.emoji_events_rounded,
                  size: 20,
                  color: Color(0xFFD97706),
                ),
                const SizedBox(width: 8),
                Text(
                  'Leaderboard',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 16.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ],
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: const Color(0xFFD97706).withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: const Color(0xFFD97706).withValues(alpha: 0.35),
                ),
              ),
              child: const Text(
                'Top 5 Standings',
                style: TextStyle(
                  color: Color(0xFFD97706),
                  fontSize: 10.5,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        top5Async.when(
          loading: () => Container(
            height: 100,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: context.cardBgColor,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: context.borderColor),
            ),
            child: const CircularProgressIndicator(strokeWidth: 2),
          ),
          error: (err, _) => Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: context.cardBgColor,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: context.borderColor),
            ),
            child: Row(
              children: [
                const Icon(Icons.error_outline_rounded, color: Colors.red, size: 20),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text('Could not load leaderboard.', style: TextStyle(fontSize: 12)),
                ),
                TextButton(
                  onPressed: () => ref.refresh(top5LeaderboardProvider),
                  child: const Text('Retry'),
                ),
              ],
            ),
          ),
          data: (users) {
            if (users.isEmpty) {
              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: context.cardBgColor,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: context.borderColor),
                ),
                child: const Center(
                  child: Text(
                    'No quiz completions yet. Take a quiz to rank #1!',
                    style: TextStyle(fontSize: 12),
                  ),
                ),
              );
            }

            return Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: context.cardBgColor,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: context.borderColor),
              ),
              child: Column(
                children: [
                  ...users.take(5).map((entry) {
                    final rank = entry.rank;
                    final isGold = rank == 1;
                    final isSilver = rank == 2;
                    final isBronze = rank == 3;

                    final Color rankColor = isGold
                        ? const Color(0xFFF59E0B)
                        : isSilver
                            ? const Color(0xFF94A3B8)
                            : isBronze
                                ? const Color(0xFFB45309)
                                : context.textSecondaryColor;

                    return Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      decoration: BoxDecoration(
                        color: (isGold || isSilver || isBronze)
                            ? rankColor.withValues(alpha: isDark ? 0.12 : 0.08)
                            : context.mutedBgColor.withValues(alpha: 0.7),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: (isGold || isSilver || isBronze)
                              ? rankColor.withValues(alpha: 0.38)
                              : Colors.transparent,
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 30,
                            height: 30,
                            decoration: BoxDecoration(
                              color: rankColor.withValues(alpha: 0.18),
                              shape: BoxShape.circle,
                            ),
                            child: Center(
                              child: isGold
                                  ? const Icon(Icons.emoji_events_rounded, size: 16, color: Color(0xFFF59E0B))
                                  : isSilver
                                      ? const Icon(Icons.military_tech_rounded, size: 16, color: Color(0xFF94A3B8))
                                      : isBronze
                                          ? const Icon(Icons.stars_rounded, size: 16, color: Color(0xFFB45309))
                                          : Text(
                                              '#$rank',
                                              style: TextStyle(
                                                fontSize: 11,
                                                fontWeight: FontWeight.w800,
                                                color: rankColor,
                                              ),
                                            ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          CircleAvatar(
                            radius: 15,
                            backgroundColor: context.mutedBgColor,
                            backgroundImage: entry.avatar.isNotEmpty && entry.avatar.startsWith('http')
                                ? NetworkImage(entry.avatar)
                                : null,
                            child: entry.avatar.isEmpty || !entry.avatar.startsWith('http')
                                ? Text(
                                    entry.initials,
                                    style: TextStyle(
                                      color: context.brandAccentColor,
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  )
                                : null,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  entry.name,
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                Text(
                                  entry.category,
                                  style: TextStyle(fontSize: 10.5, color: context.textSecondaryColor),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: isDark ? AppColors.primaryLight : AppColors.primary,
                              borderRadius: BorderRadius.circular(18),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.stars_rounded, size: 12, color: AppColors.accent),
                                const SizedBox(width: 4),
                                Text(
                                  '${entry.xp} XP',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w800,
                                    fontSize: 11,
                                    color: Colors.white,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  }),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      icon: const Icon(Icons.arrow_forward_rounded, size: 16),
                      label: const Text(
                        'See More Standings',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: isDark ? AppColors.primaryLight : AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                      onPressed: () {
                        if (auth.isAuthenticated) {
                          context.push('/leaderboard/full');
                        } else {
                          context.push('/login?redirect=/leaderboard/full');
                        }
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ],
    );
  }

  Widget _buildStatCard({
    required BuildContext context,
    required IconData icon,
    required String label,
    required String value,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: context.borderColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Container(
                width: 34,
                height: 34,
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, size: 18, color: color),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  label,
                  style: AppTextStyles.bodySmall.copyWith(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: context.textSecondaryColor,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          Text(
            value,
            style: AppTextStyles.displaySmall.copyWith(
              color: context.textPrimaryColor,
              fontWeight: FontWeight.w800,
              fontSize: 20,
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroHighlightChip extends StatelessWidget {
  final IconData icon;
  final String label;

  const _HeroHighlightChip({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: context.mutedBgColor,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: context.borderColor),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 13, color: context.brandAccentColor),
          const SizedBox(width: 5),
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: context.textPrimaryColor,
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final String? badgeText;
  final String? actionText;
  final VoidCallback? onAction;

  const _SectionHeader({
    required this.title,
    this.badgeText,
    this.actionText,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Text(
            title,
            style: AppTextStyles.displaySmall.copyWith(
              fontSize: 16.5,
              fontWeight: FontWeight.w800,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
        if (actionText != null && onAction != null)
          GestureDetector(
            onTap: onAction,
            child: Text(
              actionText!,
              style: AppTextStyles.labelBold.copyWith(
                fontSize: 12,
                color: context.brandAccentColor,
              ),
            ),
          )
        else if (badgeText != null)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: context.mutedBgColor,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Text(
              badgeText!,
              style: AppTextStyles.bodySmall.copyWith(
                fontSize: 10.5,
                fontWeight: FontWeight.w700,
                color: context.textSecondaryColor,
              ),
            ),
          ),
      ],
    );
  }
}

class _HowStepRow extends StatelessWidget {
  final String step;
  final String title;
  final String subtitle;

  const _HowStepRow({
    required this.step,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = context.isDarkMode;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 30,
          height: 30,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: isDark ? AppColors.primaryLight : AppColors.primary,
            borderRadius: BorderRadius.circular(9),
          ),
          child: Text(
            step,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 11,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: AppTextStyles.bodyMedium.copyWith(
                  fontWeight: FontWeight.w700,
                  fontSize: 13.5,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: AppTextStyles.bodySmall.copyWith(
                  fontSize: 11.5,
                  color: context.textSecondaryColor,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
