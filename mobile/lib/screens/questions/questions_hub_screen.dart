import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_strings.dart';
import '../../core/constants/app_text_styles.dart';
import '../../providers/aeo_provider.dart';
import '../../widgets/banner_ad_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/faq_section_widget.dart';
import '../../widgets/loading_state_widget.dart';

class QuestionsHubScreen extends ConsumerStatefulWidget {
  final String? initialTrack;

  const QuestionsHubScreen({super.key, this.initialTrack});

  @override
  ConsumerState<QuestionsHubScreen> createState() => _QuestionsHubScreenState();
}

class _QuestionsHubScreenState extends ConsumerState<QuestionsHubScreen> {
  final _searchController = TextEditingController();
  late String _selectedTrack;
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _selectedTrack = widget.initialTrack?.isNotEmpty == true
        ? widget.initialTrack!
        : 'all';
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final catalogAsync = ref.watch(aeoQuestionsCatalogProvider);
    final isDark = context.isDark;
    final accentColor = isDark ? AppColors.darkPrimaryAccent : AppColors.primary;

    return Scaffold(
      backgroundColor: context.scaffoldBgColor,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Programming Q&A'),
            Text(
              AppStrings.questionsSubtitle,
              style: AppTextStyles.bodySmall.copyWith(
                fontSize: 11,
                color: context.textSecondaryColor,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
        centerTitle: false,
      ),
      body: catalogAsync.when(
        loading: () => const LoadingStateWidget(
          message: 'Loading direct-answer guides...',
        ),
        error: (err, _) => ErrorStateWidget(
          message: err.toString(),
          onRetry: () => ref.refresh(aeoQuestionsCatalogProvider),
        ),
        data: (catalog) {
          final qLower = _searchQuery.trim().toLowerCase();
          final filtered = catalog.questions.where((item) {
            if (_selectedTrack != 'all' && item.trackId != _selectedTrack) {
              return false;
            }
            if (qLower.isEmpty) return true;
            final haystack = [
              item.question,
              item.directAnswer,
              item.track,
              ...item.keywords,
            ].join(' ').toLowerCase();
            return haystack.contains(qLower);
          }).toList();

          return Column(
            children: [
              Expanded(
                child: RefreshIndicator(
                  color: accentColor,
                  onRefresh: () => ref.refresh(aeoQuestionsCatalogProvider.future),
                  child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
              children: [
                // Hero banner
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.accent.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          'Direct-Answer Reference',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            color: accentColor,
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Programming Questions & Direct Answers',
                        style: AppTextStyles.displaySmall.copyWith(
                          fontSize: 21,
                          fontWeight: FontWeight.w800,
                          color: context.textPrimaryColor,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Concise direct answers, comparison tables, and code snippets across HTML, CSS, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Flutter & Dart, Node.js, C#, and interview prep.',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textSecondaryColor,
                          height: 1.45,
                        ),
                      ),
                      const SizedBox(height: 14),
                      TextField(
                        controller: _searchController,
                        onChanged: (val) => setState(() => _searchQuery = val),
                        decoration: InputDecoration(
                          hintText: 'Search HTML, Flexbox, closures, SQL JOIN...',
                          prefixIcon: const Icon(Icons.search_rounded, size: 20),
                          suffixIcon: _searchQuery.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(Icons.close_rounded, size: 18),
                                  onPressed: () {
                                    _searchController.clear();
                                    setState(() => _searchQuery = '');
                                  },
                                )
                              : null,
                          filled: true,
                          fillColor: context.mutedBgColor,
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 11,
                          ),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(16),
                            borderSide: BorderSide(color: context.borderColor),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(16),
                            borderSide: BorderSide(color: context.borderColor),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 14),

                // Track Filter Chips
                SizedBox(
                  height: 40,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: catalog.tracks.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 8),
                    itemBuilder: (context, idx) {
                      final track = catalog.tracks[idx];
                      final isSelected = _selectedTrack == track.id;
                      return ChoiceChip(
                        label: Text(track.label),
                        selected: isSelected,
                        selectedColor:
                            isDark ? AppColors.primaryLight : AppColors.primary,
                        backgroundColor: context.cardBgColor,
                        labelStyle: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: isSelected
                              ? Colors.white
                              : context.textPrimaryColor,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                          side: BorderSide(
                            color: isSelected
                                ? accentColor
                                : context.borderColor,
                          ),
                        ),
                        onSelected: (_) {
                          setState(() => _selectedTrack = track.id);
                        },
                      );
                    },
                  ),
                ),

                const SizedBox(height: 16),

                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${filtered.length} ${filtered.length == 1 ? 'Guide' : 'Guides'}',
                      style: AppTextStyles.bodySmall.copyWith(
                        fontWeight: FontWeight.w800,
                        color: context.textSecondaryColor,
                      ),
                    ),
                    if (_selectedTrack != 'all' || _searchQuery.isNotEmpty)
                      TextButton(
                        onPressed: () {
                          _searchController.clear();
                          setState(() {
                            _selectedTrack = 'all';
                            _searchQuery = '';
                          });
                        },
                        child: const Text('Reset Filters'),
                      ),
                  ],
                ),

                const SizedBox(height: 6),

                if (filtered.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: context.cardBgColor,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: context.borderColor),
                    ),
                    child: Column(
                      children: [
                        Icon(
                          Icons.search_off_rounded,
                          size: 32,
                          color: context.textMutedColor,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'No matching questions found',
                          style: AppTextStyles.bodyMedium.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  )
                else
                  for (final item in filtered)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: InkWell(
                        onTap: () => context.push('/questions/${item.slug}'),
                        borderRadius: BorderRadius.circular(20),
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: context.cardBgColor,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: context.borderColor),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 9,
                                      vertical: 3,
                                    ),
                                    decoration: BoxDecoration(
                                      color: accentColor.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    child: Text(
                                      item.track,
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w800,
                                        color: accentColor,
                                      ),
                                    ),
                                  ),
                                  Text(
                                    '${item.readingTimeMinutes} min read',
                                    style: AppTextStyles.bodySmall.copyWith(
                                      fontSize: 11,
                                      color: context.textSecondaryColor,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(
                                item.question,
                                style: AppTextStyles.bodyMedium.copyWith(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 15,
                                  color: context.textPrimaryColor,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                item.directAnswer,
                                maxLines: 3,
                                overflow: TextOverflow.ellipsis,
                                style: AppTextStyles.bodySmall.copyWith(
                                  height: 1.45,
                                  color: context.textSecondaryColor,
                                ),
                              ),
                              const SizedBox(height: 10),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.end,
                                children: [
                                  Text(
                                    'Read direct answer',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w800,
                                      color: accentColor,
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  Icon(
                                    Icons.arrow_forward_rounded,
                                    size: 14,
                                    color: accentColor,
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),

                const SizedBox(height: 8),

                const FaqSectionWidget(
                  pageKey: 'questions',
                  title: 'About Hangbug Programming Q&A',
                  showQuestionsHubAction: false,
                ),
              ],
            ),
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
