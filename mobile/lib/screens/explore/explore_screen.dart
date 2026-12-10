import 'package:flutter/material.dart';
import 'package:hangbug/widgets/tech_logo_widget.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_strings.dart';
import '../../core/constants/app_text_styles.dart';
import '../../data/technology_guides.dart';
import '../../models/category_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/core_providers.dart';
import '../../providers/dashboard_provider.dart';
import '../../providers/quiz_provider.dart';
import '../../services/analytics_service.dart';
import '../../services/notification_service.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/empty_state_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/loading_state_widget.dart';
import '../../widgets/banner_ad_widget.dart';
import '../../widgets/animated_theme_toggle.dart';
import '../../widgets/hangbug_dialog.dart';
import '../../widgets/learning_footer.dart';
import '../../widgets/technology_guide_sheet.dart';
import '../../widgets/faq_section_widget.dart';

class ExploreScreen extends ConsumerStatefulWidget {
  const ExploreScreen({super.key});

  @override
  ConsumerState<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends ConsumerState<ExploreScreen> {
  final _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedDomain = 'all';

  static const _domainFilters = <Map<String, String>>[
    {'id': 'all', 'label': 'All'},
    {'id': 'frontend', 'label': 'Frontend & Web'},
    {'id': 'backend', 'label': 'Backend & APIs'},
    {'id': 'databases', 'label': 'Databases'},
    {'id': 'mobile', 'label': 'Mobile'},
    {'id': 'cloud', 'label': 'Cloud & Data'},
  ];

  String _classifyDomain(CategoryModel cat) {
    final text = cat.name.toLowerCase();
    if (RegExp(r'html|css|react|material|angular|vue|next|tailwind|bootstrap|seo|javascript|typescript')
            .hasMatch(text) &&
        !RegExp(r'node|express|php|laravel').hasMatch(text)) {
      return 'frontend';
    }
    if (RegExp(r'sql|mysql|mongo|postgres|database').hasMatch(text) &&
        !RegExp(r'php|laravel').hasMatch(text)) {
      return 'databases';
    }
    if (RegExp(r'flutter|dart|android|ios|mobile').hasMatch(text)) {
      return 'mobile';
    }
    if (RegExp(r'azure|aws|docker|devops|agile|git|excel|power bi|powerbi|analytics')
        .hasMatch(text)) {
      return 'cloud';
    }
    return 'backend';
  }

  bool _matchesDomain(CategoryModel cat, String domainId) {
    if (domainId == 'all') return true;
    if (_classifyDomain(cat) == domainId) return true;
    final text = cat.name.toLowerCase();
    final isCombined = RegExp(r',|&|\band\b').hasMatch(text);
    if (!isCombined) return false;
    switch (domainId) {
      case 'mobile':
        return RegExp(r'flutter|dart|android|ios|mobile').hasMatch(text);
      case 'cloud':
        return RegExp(r'azure|aws|docker|devops|agile|git|excel|power bi|powerbi|analytics')
            .hasMatch(text);
      case 'databases':
        return RegExp(r'sql|mysql|mongo|postgres|database').hasMatch(text);
      case 'frontend':
        return RegExp(r'html|css|react|material|angular|vue|next|tailwind|bootstrap|seo|javascript|typescript')
            .hasMatch(text);
      case 'backend':
        return RegExp(r'node|express|php|laravel|python|django|c#|csharp').hasMatch(text);
      default:
        return false;
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _showSessionSelector(CategoryModel category) {
    if (category.questionCount <= 0) return;
    AnalyticsService.trackTechnologyView(
      technologyName: category.name,
      questionCount: category.questionCount,
      source: 'mobile_explore_selector',
    );
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _SessionSelectorSheet(category: category),
    );
  }

  String _formatTimeAgo(dynamic dateVal) {
    if (dateVal == null) return 'recently';
    DateTime? dt;
    if (dateVal is DateTime) {
      dt = dateVal;
    } else if (dateVal is String) {
      dt = DateTime.tryParse(dateVal);
    }
    if (dt == null) return 'recently';

    final diff = DateTime.now().difference(dt);
    if (diff.inSeconds < 60) return 'just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    if (diff.inDays < 7) return '${diff.inDays}d ago';
    return '${dt.day}/${dt.month}/${dt.year}';
  }

  void _showDiscardConfirmation(Map<String, dynamic> quiz) {
    final id = quiz['id']?.toString() ?? '';
    final category = quiz['category'] ?? quiz['technology'] ?? 'Quiz';
    final session = quiz['session']?.toString() ?? '1';

    HangbugDialog.confirmDelete(
      context,
      title: 'Discard Saved Progress?',
      message: 'Are you sure you want to discard your saved progress? This specific quiz attempt will be permanently deleted.',
      itemName: '$category (Session $session)',
      confirmText: 'Discard',
      loadingText: 'Discarding...',
      permanent: true,
      onConfirm: () async {
        final success = await ref
            .read(quizRepositoryProvider)
            .discardAttempt(id);
        if (success) {
          ref.invalidate(inProgressAttemptsProvider);
          AppNotificationService.info(
            id: 'mobile-discard-attempt',
            title: 'Attempt discarded',
            message: 'Quiz progress discarded.',
          );
        } else {
          AppNotificationService.error(
            title: 'Discard failed',
            message: 'Failed to discard saved attempt.',
          );
          throw Exception('Failed to discard saved attempt.');
        }
      },
    );
  }

  Widget _buildSavedQuizzesSection(
    BuildContext context,
    List<Map<String, dynamic>> attempts,
  ) {
    if (attempts.isEmpty) return const SizedBox.shrink();
    final isDark = context.isDark;

    return Padding(
      padding: const EdgeInsets.only(left: 16.0, right: 16.0, bottom: 12.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                Icons.bookmark_added_rounded,
                size: 17,
                color: context.brandAccentColor,
              ),
              const SizedBox(width: 6),
              Text(
                'Saved In-Progress Quizzes',
                style: AppTextStyles.bodyMedium.copyWith(
                  fontWeight: FontWeight.w800,
                  fontSize: 13.5,
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                decoration: BoxDecoration(
                  color: context.brandAccentColor.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  '${attempts.length} Saved',
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w800,
                    color: context.brandAccentColor,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 168,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: attempts.length,
              separatorBuilder: (context, index) => const SizedBox(width: 12),
              itemBuilder: (context, index) {
                final quiz = attempts[index];
                final category =
                    (quiz['category'] ?? quiz['technology'] ?? 'Quiz')
                        .toString();
                final session =
                    int.tryParse(quiz['session']?.toString() ?? '1') ?? 1;
                final answered =
                    int.tryParse(quiz['answeredCount']?.toString() ?? '0') ?? 0;
                final total =
                    int.tryParse(quiz['totalQuestions']?.toString() ?? '0') ??
                    0;
                final pct = (total > 0 ? (answered / total) : 0.0).clamp(
                  0.0,
                  1.0,
                );
                final pctInt = (pct * 100).round();
                final lastSaved = quiz['lastSavedAt'] ?? quiz['updatedAt'];

                return Container(
                  width: 296,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(
                      color: context.brandAccentColor.withValues(alpha: 0.35),
                      width: 1.4,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(
                          alpha: isDark ? 0.25 : 0.05,
                        ),
                        blurRadius: 14,
                        offset: const Offset(0, 5),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      // Top Row: Title, Session Badge, Time
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  category,
                                  style: AppTextStyles.bodyMedium.copyWith(
                                    fontWeight: FontWeight.w800,
                                    fontSize: 14.5,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 2,
                                      ),
                                      decoration: BoxDecoration(
                                        color: context.brandAccentColor
                                            .withValues(alpha: 0.12),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        session == 0
                                            ? 'All Sessions'
                                            : 'Session $session',
                                        style: TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.w800,
                                          color: context.brandAccentColor,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 6),
                                    Icon(
                                      Icons.access_time_rounded,
                                      size: 11,
                                      color: context.textSecondaryColor,
                                    ),
                                    const SizedBox(width: 2),
                                    Text(
                                      _formatTimeAgo(lastSaved),
                                      style: TextStyle(
                                        fontSize: 10,
                                        color: context.textSecondaryColor,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          // Discard Button
                          Container(
                            width: 30,
                            height: 30,
                            decoration: BoxDecoration(
                              color: context.errorBgColor,
                              shape: BoxShape.circle,
                            ),
                            child: IconButton(
                              icon: Icon(
                                Icons.delete_outline_rounded,
                                size: 16,
                                color: context.errorColor,
                              ),
                              padding: EdgeInsets.zero,
                              tooltip: 'Discard progress',
                              onPressed: () => _showDiscardConfirmation(quiz),
                            ),
                          ),
                        ],
                      ),

                      // Thick Pill Progress Bar & Stats (Reference Mockup 1 & 2)
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                '$answered / $total questions completed',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: context.textSecondaryColor,
                                ),
                              ),
                              Text(
                                '$pctInt%',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                  color: context.brandAccentColor,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Container(
                            height: 10,
                            width: double.infinity,
                            decoration: BoxDecoration(
                              color: context.borderColor.withValues(alpha: 0.7),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: FractionallySizedBox(
                              alignment: Alignment.centerLeft,
                              widthFactor: pct.clamp(0.06, 1.0),
                              child: Container(
                                decoration: BoxDecoration(
                                  gradient: const LinearGradient(
                                    colors: [
                                      AppColors.accent,
                                      Color(0xFFE0B15E),
                                    ],
                                  ),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),

                      // Resume Button
                      SizedBox(
                        width: double.infinity,
                        height: 36,
                        child: ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: isDark
                                ? AppColors.primaryLight
                                : AppColors.primary,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(horizontal: 12),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(18),
                            ),
                            elevation: 0,
                          ),
                          icon: const Icon(Icons.play_arrow_rounded, size: 17),
                          label: const Text(
                            'Resume Quiz',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          onPressed: () {
                            context
                                .push(
                                  '/quiz',
                                  extra: {
                                    'category': category,
                                    'session': session,
                                    'attemptId': quiz['id'],
                                  },
                                )
                                .then((_) {
                                  ref.invalidate(inProgressAttemptsProvider);
                                });
                          },
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFeaturedCategoriesRow(
    BuildContext context,
    List<CategoryModel> categories,
  ) {
    final isDark = context.isDark;
    final showcase = categories.take(6).toList();
    if (showcase.isEmpty) return const SizedBox.shrink();

    final badgeColors = <Color>[
      AppColors.primary,
      AppColors.accent,
      AppColors.secondary,
    ];

    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Featured Tracks',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 15.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  '${categories.length} Tracks',
                  style: AppTextStyles.labelBold.copyWith(
                    fontSize: 11.5,
                    color: context.brandAccentColor,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 132,
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              scrollDirection: Axis.horizontal,
              itemCount: showcase.length,
              separatorBuilder: (context, index) => const SizedBox(width: 12),
              itemBuilder: (context, index) {
                final cat = showcase[index];
                final tint = badgeColors[index % badgeColors.length];
                return GestureDetector(
                  onTap: () => _showSessionSelector(cat),
                  child: Container(
                    width: 112,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 14,
                    ),
                    decoration: BoxDecoration(
                      color: isDark
                          ? context.cardBgColor
                          : tint.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(22),
                      border: Border.all(
                        color: tint.withValues(alpha: isDark ? 0.35 : 0.2),
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(
                            alpha: isDark ? 0.2 : 0.03,
                          ),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        TechLogoWidget(
                          name: cat.name,
                          size: 44,
                          borderRadius: 15,
                          fallbackIconColor:
                              isDark && tint == AppColors.primary
                                  ? AppColors.accentLight
                                  : tint,
                        ),
                        const SizedBox(height: 10),
                        Text(
                          cat.name,
                          style: AppTextStyles.bodyMedium.copyWith(
                            fontWeight: FontWeight.w800,
                            fontSize: 12.5,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 2),
                        Text(
                          cat.questionCount > 0
                              ? '${cat.questionCount} Qs'
                              : 'Multi-track',
                          style: AppTextStyles.bodySmall.copyWith(
                            fontSize: 10.5,
                            color: context.textSecondaryColor,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);
    final authState = ref.watch(authProvider);
    final inProgressAsync = authState.isAuthenticated
        ? ref.watch(inProgressAttemptsProvider)
        : null;

    return Scaffold(
      backgroundColor: context.scaffoldBgColor,
      appBar: AppBar(
        titleSpacing: 16,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Explore Technologies',
              style: AppTextStyles.displaySmall.copyWith(
                fontSize: 17,
                fontWeight: FontWeight.w800,
              ),
              overflow: TextOverflow.ellipsis,
            ),
            Text(
              AppStrings.exploreSubtitle,
              style: AppTextStyles.bodySmall.copyWith(
                fontSize: 11,
                color: context.textSecondaryColor,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
        actions: [
          const AnimatedThemeToggleButton(
            iconSize: 18,
            circular: true,
            margin: EdgeInsets.only(right: 8),
          ),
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
                ref.invalidate(categoriesProvider);
                if (authState.isAuthenticated) {
                  ref.invalidate(inProgressAttemptsProvider);
                }
              },
              tooltip: 'Refresh Categories',
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: categoriesAsync.when(
              loading: () => const LoadingStateWidget(
                message: 'Loading technologies...',
              ),
              error: (err, _) => ErrorStateWidget(
                message: err.toString(),
                onRetry: () => ref.refresh(categoriesProvider),
              ),
              data: (categories) {
                final q = _searchQuery.toLowerCase().trim();
                final activeCategories = categories
                    .where((c) => c.isEnabled != false)
                    .where((c) => c.questionCount > 0)
                    .toList();
                final availableDomains = _domainFilters
                    .where(
                      (d) =>
                          d['id'] == 'all' ||
                          activeCategories.any(
                            (c) => _matchesDomain(c, d['id']!),
                          ),
                    )
                    .toList();
                final filtered = activeCategories
                    .where(
                      (c) => _matchesDomain(c, _selectedDomain),
                    )
                    .where((c) {
                      if (q.isEmpty) return true;
                      final name = c.name.toLowerCase();
                      final slug = (c.slug ?? '').toLowerCase();
                      final isCSharpQuery =
                          q == 'c#' ||
                          q == 'csharp' ||
                          q == 'c sharp' ||
                          const ['c#', 'csharp', 'c sharp', 'c-sharp', 'dotnet', '.net']
                              .any((alias) => alias == q || (q.length >= 2 && alias.contains(q)));
                      if (isCSharpQuery && (name == 'c#' || slug == 'csharp')) return true;
                      final isReactQuery =
                          q == 'react js' || q == 'reactjs' || q == 'react.js' || q == 'react';
                      if (isReactQuery && (name == 'react.js' || name == 'react')) return true;
                      final isMaterialUiQuery =
                          q == 'mui' ||
                          q == 'materialui' ||
                          q == 'material-ui' ||
                          q == 'material ui' ||
                          q == 'mterial ui';
                      if (isMaterialUiQuery && name == 'material ui') return true;
                      final isMongoDbQuery =
                          q == 'mongo db' || q == 'mongodb' || q == 'mongo';
                      if (isMongoDbQuery && name == 'mongodb') return true;
                      final isAzureQuery =
                          q == 'microsoft azure' ||
                          q == 'ms azure' ||
                          q == 'windows azure' ||
                          q == 'azure';
                      if (isAzureQuery &&
                          (name == 'azure' || name.contains('azure'))) {
                        return true;
                      }
                      final isAgileDevOpsQuery =
                          q == 'agile and devops' ||
                          q == 'agile & devops' ||
                          q == 'agile devops' ||
                          q == 'agile' ||
                          q == 'devops' ||
                          q == 'scrum' ||
                          q == 'ci/cd' ||
                          q == 'cicd';
                      if (isAgileDevOpsQuery &&
                          (name == 'agile & devops' ||
                              name == 'agile and devops' ||
                              name.contains('agile'))) {
                        return true;
                      }
                      return name.contains(q);
                    })
                    .toList();

                return RefreshIndicator(
                  color: context.brandAccentColor,
                  onRefresh: () async {
                    ref.invalidate(categoriesProvider);
                    if (authState.isAuthenticated) {
                      ref.invalidate(inProgressAttemptsProvider);
                    }
                    await ref.read(categoriesProvider.future);
                  },
                  child: Column(
                    children: [
                      // Search Bar
                      Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16.0,
                          vertical: 8.0,
                        ),
                        child: AppTextField(
                          hint:
                              'Search technologies (e.g. React, PHP, Python)...',
                          controller: _searchController,
                          prefixIcon: Icon(
                            Icons.search_rounded,
                            size: 20,
                            color: context.textSecondaryColor,
                          ),
                          suffixIcon: _searchQuery.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(
                                    Icons.clear_rounded,
                                    size: 18,
                                  ),
                                  onPressed: () {
                                    _searchController.clear();
                                    setState(() => _searchQuery = '');
                                  },
                                )
                              : null,
                          onChanged: (v) => setState(() => _searchQuery = v),
                        ),
                      ),

                      // Domain Filter Chips (only domains with genuinely active categories)
                      if (availableDomains.length > 2)
                        SizedBox(
                          height: 40,
                          child: ListView.separated(
                            scrollDirection: Axis.horizontal,
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            itemCount: availableDomains.length,
                            separatorBuilder: (_, _) => const SizedBox(width: 8),
                            itemBuilder: (context, idx) {
                              final domain = availableDomains[idx];
                              final id = domain['id']!;
                              final label = domain['label']!;
                              final isSelected = _selectedDomain == id;
                              return FilterChip(
                                label: Text(
                                  label,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: isSelected
                                        ? Colors.white
                                        : context.textPrimaryColor,
                                  ),
                                ),
                                selected: isSelected,
                                showCheckmark: false,
                                selectedColor: AppColors.primary,
                                backgroundColor: context.cardBgColor,
                                side: BorderSide(
                                  color: isSelected
                                      ? AppColors.primary
                                      : context.borderColor,
                                ),
                                onSelected: (_) =>
                                    setState(() => _selectedDomain = id),
                              );
                            },
                          ),
                        ),
                      if (availableDomains.length > 2)
                        const SizedBox(height: 8),

                      // Saved In-Progress Quizzes Section
                      if (inProgressAsync != null)
                        inProgressAsync.when(
                          data: (attempts) =>
                              _buildSavedQuizzesSection(context, attempts),
                          loading: () => const SizedBox.shrink(),
                          error: (error, stack) => const SizedBox.shrink(),
                        ),

                      // Featured Horizontal Categories (Reference Mockup 1) when not searching
                      if (_searchQuery.isEmpty && filtered.length > 2)
                        _buildFeaturedCategoriesRow(context, filtered),

                      // Grid / List of technologies (Reference Mockup 2 Levels Style)
                      Expanded(
                        child: filtered.isEmpty
                            ? ListView(
                                children: [
                                  EmptyStateWidget(
                                    title: 'No technologies found',
                                    subtitle: _searchQuery.isEmpty
                                        ? 'No technology tracks available.'
                                        : 'No matches found for "$_searchQuery".',
                                    icon: Icons.search_off_rounded,
                                  ),
                                  LearningFooter(categories: categories),
                                ],
                              )
                            : ListView.separated(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 16.0,
                                  vertical: 8.0,
                                ),
                                itemCount: filtered.length + 1,
                                separatorBuilder: (context, index) =>
                                    const SizedBox(height: 10),
                                itemBuilder: (context, index) {
                                  if (index == filtered.length) {
                                    return Column(
                                      children: [
                                        const SizedBox(height: 8),
                                        const FaqSectionWidget(
                                          pageKey: 'technologies',
                                          title: 'Quiz Sessions — Quick FAQs',
                                          subtitle:
                                              'Answers on how technology sessions, saved attempts, and score-based certificates work.',
                                        ),
                                        LearningFooter(categories: categories),
                                      ],
                                    );
                                  }
                                  final cat = filtered[index];
                                  return _buildTechCard(cat);
                                },
                              ),
                      ),
                    ],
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

  Widget _buildTechCard(CategoryModel cat) {
    final isDark = context.isDark;
    final techGuide = TechnologyGuidesRegistry.findForCategory(cat.name);
    return Container(
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: context.borderColor.withValues(alpha: 0.7),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.22 : 0.04),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(20),
        child: InkWell(
          borderRadius: BorderRadius.circular(20),
          onTap: () => _showSessionSelector(cat),
          child: Padding(
            padding: const EdgeInsets.all(14.0),
            child: Row(
              children: [
                TechLogoWidget(
                  name: cat.name,
                  size: 48,
                  borderRadius: 15,
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        cat.name,
                        style: AppTextStyles.bodyLarge.copyWith(
                          fontWeight: FontWeight.w800,
                          fontSize: 15,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        cat.questionCount > 0
                            ? '${cat.questionCount} Questions${cat.sessions.length > 1 ? ' · ${cat.sessions.length} Sessions' : ''}'
                            : 'Multi-session track',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textSecondaryColor,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                if (techGuide != null) ...[
                  IconButton(
                    icon: Icon(
                      Icons.menu_book_outlined,
                      size: 19,
                      color: context.brandAccentColor,
                    ),
                    tooltip: '${cat.name} Study Guide',
                    onPressed: () => TechnologyGuideSheet.show(context, techGuide),
                  ),
                ],
                // Reference Mockup 2 Right Pill Badge
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 11,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: isDark ? AppColors.primaryLight : AppColors.primary,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.stars_rounded,
                        size: 13,
                        color: AppColors.accent,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        cat.sessions.length > 1
                            ? '${cat.sessions.length} Lvls'
                            : 'Start',
                        style: AppTextStyles.labelBold.copyWith(
                          color: Colors.white,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SessionSelectorSheet extends ConsumerStatefulWidget {
  final CategoryModel category;

  const _SessionSelectorSheet({required this.category});

  @override
  ConsumerState<_SessionSelectorSheet> createState() =>
      _SessionSelectorSheetState();
}

class _SessionSelectorSheetState extends ConsumerState<_SessionSelectorSheet> {
  int _selectedSession = 1;
  bool _isAllSessions = false;
  List<CategorySessionInfo> _sessions = [];
  bool _isLoading = true;
  String? _sessionsError;

  @override
  void initState() {
    super.initState();
    _fetchSessions();
  }

  Future<void> _fetchSessions() async {
    try {
      final repo = ref.read(quizRepositoryProvider);
      final list = await repo.getCategorySessionDetails(widget.category.name);
      if (mounted) {
        final availableSessions = list.isNotEmpty
            ? list
            : widget.category.sessions
                  .map((session) => CategorySessionInfo(
                    session: session,
                    title: 'Session $session',
                  ))
                  .toList();
        setState(() {
          _sessions = availableSessions;
          _selectedSession =
              availableSessions.isNotEmpty ? availableSessions.first.session : 1;
          _sessionsError = availableSessions.isEmpty
              ? 'No published quiz sessions are available for this category right now.'
              : null;
          _isLoading = false;
        });
      }
    } catch (error) {
      debugPrint('Explore session fetch failed: $error');
      if (mounted) {
        final fallbackList = widget.category.sessions
            .map((s) => CategorySessionInfo(session: s, title: 'Session $s'))
            .toList();
        setState(() {
          _sessions = fallbackList;
          _selectedSession = fallbackList.isNotEmpty ? fallbackList.first.session : 1;
          _sessionsError = fallbackList.isEmpty
              ? 'Unable to load quiz sessions. Please try again.'
              : null;
          _isLoading = false;
        });
      }
    }
  }

  CategorySessionInfo? get _selectedSessionInfo {
    for (final s in _sessions) {
      if (s.session == _selectedSession) return s;
    }
    return null;
  }

  void _startQuiz() {
    if (_sessions.isEmpty) {
      AppNotificationService.error(
        title: 'No sessions available',
        message: _sessionsError ??
            'No published quiz sessions are available for this category.',
      );
      return;
    }
    final selectedInfo = _selectedSessionInfo;
    Navigator.of(context).pop();
    context.push(
      '/quiz/play',
      extra: {
        'category': widget.category.name,
        'session': _isAllSessions ? 0 : _selectedSession,
        if (!_isAllSessions &&
            selectedInfo != null &&
            selectedInfo.hasCustomTitle)
          'sessionTitle': selectedInfo.title,
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = context.isDarkMode;
    final hasCustomTitles = _sessions.any((s) => s.hasCustomTitle);
    final totalQuestionsCount = _sessions.fold<int>(
      0,
      (sum, s) => sum + s.count,
    );
    final displayTotalQuestions = totalQuestionsCount > 0
        ? totalQuestionsCount
        : widget.category.questionCount;
    final selectedInfo = _selectedSessionInfo;

    return Container(
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
        border: Border(
          top: BorderSide(color: context.borderColor),
        ),
      ),
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Drag handle
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: context.borderColor,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 18),

          // Reference Mockup 2 Detail Header with Stars + Total Count
          Row(
            children: [
              TechLogoWidget(
                name: widget.category.name,
                size: 48,
                borderRadius: 15,
                fallbackIconColor:
                    isDark ? AppColors.accentLight : AppColors.primary,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      widget.category.name,
                      style: AppTextStyles.displaySmall.copyWith(
                        fontSize: 19,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Row(
                      children: [
                        ...List.generate(
                          5,
                          (i) => Icon(
                            Icons.star_rounded,
                            size: 14,
                            color: i < 4
                                ? AppColors.accent
                                : context.borderColor,
                          ),
                        ),
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(
                            displayTotalQuestions > 0
                                ? '${_sessions.length} ${_sessions.length == 1 ? 'Session' : 'Sessions'} · $displayTotalQuestions Qs'
                                : 'Select any session to start',
                            style: AppTextStyles.bodySmall.copyWith(
                              fontSize: 11.5,
                              color: context.textSecondaryColor,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 20),

          if (_isLoading)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 24.0),
              child: Center(
                child: CircularProgressIndicator(
                  valueColor: AlwaysStoppedAnimation<Color>(
                    context.brandAccentColor,
                  ),
                ),
              ),
            )
          else if (_sessions.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 20.0),
              child: Text(
                _sessionsError ??
                    'No published quiz sessions are available for this category.',
                style: AppTextStyles.bodySmall.copyWith(
                  color: context.textSecondaryColor,
                ),
                textAlign: TextAlign.center,
              ),
            )
          else ...[
            Text(
              'Sessions',
              style: AppTextStyles.labelBold.copyWith(
                color: context.textSecondaryColor,
                fontSize: 11.5,
              ),
            ),
            const SizedBox(height: 10),

            // All Sessions option if multiple sessions exist
            if (_sessions.length > 1) ...[
              Material(
                color: _isAllSessions
                    ? (isDark
                          ? AppColors.darkPrimaryAccent.withValues(alpha: 0.16)
                          : AppColors.accentLight)
                    : context.mutedBgColor,
                borderRadius: BorderRadius.circular(16),
                child: InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () {
                    setState(() {
                      _isAllSessions = true;
                    });
                  },
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 13,
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            displayTotalQuestions > 0
                                ? 'All Sessions ($displayTotalQuestions Questions)'
                                : 'All Sessions (Complete Track)',
                            style: AppTextStyles.bodyMedium.copyWith(
                              fontWeight: FontWeight.w700,
                              color: _isAllSessions
                                  ? context.brandAccentColor
                                  : context.textPrimaryColor,
                            ),
                          ),
                        ),
                        if (_isAllSessions)
                          Icon(
                            Icons.check_circle_rounded,
                            color: context.brandAccentColor,
                            size: 18,
                          ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 10),
            ],

            // Individual Sessions
            ConstrainedBox(
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(context).size.height * 0.4,
              ),
              child: hasCustomTitles
                  ? ListView.separated(
                      shrinkWrap: true,
                      itemCount: _sessions.length,
                      separatorBuilder: (context, index) =>
                          const SizedBox(height: 8),
                      itemBuilder: (context, index) {
                        final sess = _sessions[index];
                        final isSelected =
                            !_isAllSessions && _selectedSession == sess.session;
                        return Material(
                          color: isSelected
                              ? (isDark
                                    ? AppColors.primaryLight
                                    : AppColors.primary)
                              : context.mutedBgColor,
                          borderRadius: BorderRadius.circular(16),
                          child: InkWell(
                            borderRadius: BorderRadius.circular(16),
                            onTap: () {
                              setState(() {
                                _selectedSession = sess.session;
                                _isAllSessions = false;
                              });
                            },
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 11,
                              ),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                  color: isSelected
                                      ? context.brandAccentColor
                                      : context.borderColor,
                                ),
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 34,
                                    height: 34,
                                    decoration: BoxDecoration(
                                      color: isSelected
                                          ? Colors.white.withValues(alpha: 0.18)
                                          : context.cardBgColor,
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    child: Center(
                                      child: Text(
                                        'S${sess.session}',
                                        style: AppTextStyles.mono.copyWith(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w800,
                                          color: isSelected
                                              ? Colors.white
                                              : context.brandAccentColor,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          sess.hasCustomTitle
                                              ? sess.title
                                              : 'Session ${sess.session}',
                                          style: AppTextStyles.bodyMedium
                                              .copyWith(
                                                fontWeight: FontWeight.w700,
                                                fontSize: 13.5,
                                                color: isSelected
                                                    ? Colors.white
                                                    : context.textPrimaryColor,
                                              ),
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        if (sess.count > 0) ...[
                                          const SizedBox(height: 2),
                                          Text(
                                            'Session ${sess.session} · ${sess.count} Questions',
                                            style: AppTextStyles.bodySmall
                                                .copyWith(
                                                  fontSize: 11,
                                                  color: isSelected
                                                      ? Colors.white.withValues(
                                                          alpha: 0.85,
                                                        )
                                                      : context
                                                            .textSecondaryColor,
                                                ),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                  if (isSelected)
                                    const Icon(
                                      Icons.check_circle_rounded,
                                      color: Colors.white,
                                      size: 18,
                                    ),
                                ],
                              ),
                            ),
                          ),
                        );
                      },
                    )
                  : SingleChildScrollView(
                      child: Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: _sessions.map((sess) {
                          final isSelected =
                              !_isAllSessions &&
                              _selectedSession == sess.session;
                          return ChoiceChip(
                            label: Text(
                              sess.count > 0
                                  ? 'Session ${sess.session} (${sess.count})'
                                  : 'Session ${sess.session}',
                            ),
                            selected: isSelected,
                            selectedColor: isDark
                                ? AppColors.primaryLight
                                : AppColors.primary,
                            backgroundColor: context.mutedBgColor,
                            labelStyle: TextStyle(
                              color: isSelected
                                  ? Colors.white
                                  : context.textPrimaryColor,
                              fontWeight: FontWeight.w700,
                              fontSize: 13,
                            ),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(14),
                              side: BorderSide(
                                color: isSelected
                                    ? context.brandAccentColor
                                    : context.borderColor,
                              ),
                            ),
                            onSelected: (selected) {
                              if (selected) {
                                setState(() {
                                  _selectedSession = sess.session;
                                  _isAllSessions = false;
                                });
                              }
                            },
                          );
                        }).toList(),
                      ),
                    ),
            ),

            const SizedBox(height: 16),

            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
              decoration: BoxDecoration(
                color: isDark
                    ? AppColors.darkPrimaryAccent.withValues(alpha: 0.12)
                    : AppColors.accentLight.withValues(alpha: 0.5),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: context.borderColor),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Selected Session:',
                    style: AppTextStyles.bodySmall.copyWith(
                      fontWeight: FontWeight.w600,
                      color: context.textPrimaryColor,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Flexible(
                    child: Text(
                      '${widget.category.name} · ${_isAllSessions ? 'All Sessions (Complete Track)' : (selectedInfo != null && selectedInfo.hasCustomTitle ? 'S$_selectedSession: ${selectedInfo.title}' : 'Session $_selectedSession')}',
                      style: AppTextStyles.bodySmall.copyWith(
                        fontWeight: FontWeight.w800,
                        color: context.brandAccentColor,
                      ),
                      overflow: TextOverflow.ellipsis,
                      textAlign: TextAlign.right,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 18),

            AppButton(
              text: _isAllSessions
                  ? 'Start All Sessions Quiz'
                  : 'Start Session Quiz',
              onPressed: _startQuiz,
              icon: const Icon(
                Icons.play_arrow_rounded,
                color: Colors.white,
                size: 20,
              ),
            ),
          ],
        ],
      ),
    );
  }
}
