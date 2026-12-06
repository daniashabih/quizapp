import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../models/admin_models.dart';
import '../../models/question_model.dart';
import '../../providers/admin_provider.dart';
import '../../providers/dashboard_provider.dart';
import '../../services/notification_service.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/empty_state_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/hangbug_dialog.dart';
import '../../widgets/loading_state_widget.dart';

class AdminQuestionsScreen extends ConsumerStatefulWidget {
  const AdminQuestionsScreen({super.key});

  @override
  ConsumerState<AdminQuestionsScreen> createState() => _AdminQuestionsScreenState();
}

class _AdminQuestionsScreenState extends ConsumerState<AdminQuestionsScreen> {
  String _searchQuery = '';
  bool _isSeeding = false;
  bool _isDisablingEmpty = false;

  Future<void> _handleSeedHighDemand([
    List<String>? targetCategories,
    bool includeLowCoverage = true,
  ]) async {
    if (_isSeeding || _isDisablingEmpty) return;
    setState(() => _isSeeding = true);
    try {
      final msg = await ref
          .read(adminControllerProvider.notifier)
          .seedHighDemandQuestions(
            categories: targetCategories,
            onlyEmpty: targetCategories == null || targetCategories.isEmpty,
            includeLowCoverage: includeLowCoverage,
          );
      if (!mounted) return;
      if (msg != null) {
        AppNotificationService.success(
          title: 'Questions Populated',
          message: msg,
        );
      } else {
        AppNotificationService.error(
          title: 'Seed Failed',
          message: ref.read(adminControllerProvider.notifier).lastErrorMessage ??
              'Failed to populate starter questions.',
        );
      }
    } finally {
      if (mounted) setState(() => _isSeeding = false);
    }
  }

  Future<void> _handleDisableEmpty([List<String>? categoryIds]) async {
    if (_isSeeding || _isDisablingEmpty) return;
    setState(() => _isDisablingEmpty = true);
    try {
      final msg = await ref
          .read(adminControllerProvider.notifier)
          .disableEmptyCategories(
            categoryIds: categoryIds,
            onlyNonStarter: categoryIds == null || categoryIds.isEmpty,
          );
      if (!mounted) return;
      if (msg != null) {
        AppNotificationService.success(
          title: 'Categories Updated',
          message: msg,
        );
      } else {
        AppNotificationService.error(
          title: 'Disable Failed',
          message: ref.read(adminControllerProvider.notifier).lastErrorMessage ??
              'Failed to disable empty categories.',
        );
      }
    } finally {
      if (mounted) setState(() => _isDisablingEmpty = false);
    }
  }

  Widget _buildCoverageBanner(QuestionCoverageSummary coverage) {
    final gaps = coverage.combinedGapCategories;
    if (gaps.isEmpty) return const SizedBox.shrink();
    final seedableCount = coverage.seedableTargetCategories.length;
    final lowCount = coverage.seedableLowCoverageCategories.length;
    final unusedCount = coverage.unusedOrDuplicateCategories.length;

    return Container(
      margin: const EdgeInsets.fromLTRB(16, 12, 16, 4),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: context.brandAccentColor.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: context.brandAccentColor.withValues(alpha: 0.28),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.auto_awesome_rounded,
                  size: 18, color: context.brandAccentColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  '${coverage.emptyCount} Empty Track(s)${lowCount > 0 ? ' · $lowCount Low (<15 Qs)' : ''}${unusedCount > 0 ? ' · $unusedCount Unused/Duplicate' : ''}',
                  style: AppTextStyles.labelBold.copyWith(fontSize: 13.5),
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            'Populate curated 25-question verified packs, generate with AI, or disable unused/duplicate empty tracks.',
            style: AppTextStyles.bodySmall.copyWith(
              color: context.textSecondaryColor,
              fontSize: 11.5,
            ),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              if (seedableCount > 0)
                FilledButton.icon(
                  onPressed: (_isSeeding || _isDisablingEmpty)
                      ? null
                      : () => _handleSeedHighDemand(),
                  icon: _isSeeding
                      ? const SizedBox(
                          width: 14,
                          height: 14,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.white),
                        )
                      : const Icon(Icons.auto_awesome_rounded, size: 15),
                  label: Text(_isSeeding
                      ? 'Populating...'
                      : 'Populate $seedableCount High-Demand Tracks'),
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                        horizontal: 12, vertical: 8),
                    textStyle: const TextStyle(
                        fontSize: 12, fontWeight: FontWeight.w700),
                  ),
                ),
              if (unusedCount > 0)
                OutlinedButton.icon(
                  onPressed: (_isSeeding || _isDisablingEmpty)
                      ? null
                      : () => _handleDisableEmpty(),
                  icon: const Icon(Icons.visibility_off_outlined, size: 15),
                  label: Text(_isDisablingEmpty
                      ? 'Disabling...'
                      : 'Disable $unusedCount Unused/Duplicate'),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 12, vertical: 8),
                    textStyle: const TextStyle(
                        fontSize: 12, fontWeight: FontWeight.w600),
                  ),
                ),
              OutlinedButton.icon(
                onPressed: () => context.push('/admin/ai-generator'),
                icon: const Icon(Icons.bolt_rounded, size: 15),
                label: const Text('AI Generator'),
                style: OutlinedButton.styleFrom(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  textStyle: const TextStyle(
                      fontSize: 12, fontWeight: FontWeight.w600),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 36,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: gaps.length > 18 ? 18 : gaps.length,
              separatorBuilder: (_, _) => const SizedBox(width: 6),
              itemBuilder: (context, index) {
                final item = gaps[index];
                final hasPack = item.hasStarterPack &&
                    (item.starterPackName?.isNotEmpty ?? false);
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        item.name,
                        style: const TextStyle(
                            fontSize: 11.5, fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(width: 6),
                      if (hasPack)
                        InkWell(
                          onTap: (_isSeeding || _isDisablingEmpty)
                              ? null
                              : () => _handleSeedHighDemand(
                                  [item.starterPackName ?? item.name]),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 6, vertical: 3),
                            decoration: BoxDecoration(
                              color: AppColors.primary,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '+${item.starterPackCount > 0 ? item.starterPackCount : 25}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 10.5,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                      if (!item.isDuplicateAlias) ...[
                        const SizedBox(width: 4),
                        InkWell(
                          onTap: () => context.push(
                            '/admin/ai-generator?topic=${Uri.encodeComponent(item.name)}&count=15',
                          ),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 6, vertical: 3),
                            decoration: BoxDecoration(
                              color: context.brandAccentColor
                                  .withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              'AI',
                              style: TextStyle(
                                color: context.brandAccentColor,
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                      ],
                      if (item.canDisable &&
                          (item.questionCount == 0 || item.isDuplicateAlias)) ...[
                        const SizedBox(width: 4),
                        InkWell(
                          onTap: (_isSeeding || _isDisablingEmpty)
                              ? null
                              : () => _handleDisableEmpty([item.id]),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 6, vertical: 3),
                            decoration: BoxDecoration(
                              color: Colors.amber.withValues(alpha: 0.2),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              item.isDuplicateAlias ? 'Disable Alias' : 'Disable',
                              style: TextStyle(
                                color: Colors.amber.shade900,
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                      ],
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

  @override
  Widget build(BuildContext context) {
    final questionsAsync = ref.watch(adminQuestionsProvider);
    final categoriesAsync = ref.watch(categoriesProvider);
    final coverageAsync = ref.watch(adminQuestionCoverageProvider);
    final selectedCategory = ref.watch(adminCategoryFilterProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Question Bank'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'Refresh',
            onPressed: () {
              ref.invalidate(adminQuestionsProvider);
              ref.invalidate(adminQuestionCoverageProvider);
            },
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add),
        label: const Text('New Question'),
        onPressed: () => _openCreateQuestionDialog(),
      ),
      body: Column(
        children: [
          coverageAsync.when(
            data: (coverage) => _buildCoverageBanner(coverage),
            loading: () => const SizedBox.shrink(),
            error: (_, _) => const SizedBox.shrink(),
          ),
          // Filter & Search Header
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            color: context.cardBgColor,
            child: Column(
              children: [
                // Search Input
                TextField(
                  decoration: InputDecoration(
                    hintText: 'Search questions by text...',
                    prefixIcon: const Icon(Icons.search, size: 20),
                    isDense: true,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: context.borderColor),
                    ),
                  ),
                  onChanged: (val) => setState(() => _searchQuery = val.trim().toLowerCase()),
                ),
                const SizedBox(height: 10),
                // Category Filter Pills
                categoriesAsync.when(
                  data: (cats) => SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        FilterChip(
                          label: const Text('All'),
                          selected: selectedCategory == null,
                          onSelected: (_) => ref.read(adminCategoryFilterProvider.notifier).state = null,
                        ),
                        const SizedBox(width: 8),
                        ...cats.map((c) => Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: FilterChip(
                                label: Text(c.name),
                                selected: selectedCategory == c.name,
                                onSelected: (sel) {
                                  ref.read(adminCategoryFilterProvider.notifier).state =
                                      sel ? c.name : null;
                                },
                              ),
                            )),
                      ],
                    ),
                  ),
                  loading: () => const SizedBox.shrink(),
                  error: (err, stack) => const SizedBox.shrink(),
                ),
              ],
            ),
          ),
          const Divider(height: 1),

          // Questions List
          Expanded(
            child: questionsAsync.when(
              loading: () => const LoadingStateWidget(message: 'Loading question bank...'),
              error: (err, stack) => ErrorStateWidget(
                message: 'Failed to load questions: ${err.toString()}',
                onRetry: () => ref.invalidate(adminQuestionsProvider),
              ),
              data: (questions) {
                final filtered = questions.where((q) {
                  if (_searchQuery.isEmpty) return true;
                  return q.question.toLowerCase().contains(_searchQuery) ||
                      q.category.toLowerCase().contains(_searchQuery);
                }).toList();

                if (filtered.isEmpty) {
                  return EmptyStateWidget(
                    icon: Icons.quiz_outlined,
                    title: 'No Questions Found',
                    subtitle: _searchQuery.isNotEmpty
                        ? 'No questions match "$_searchQuery".'
                        : 'No questions in this category yet. Click "New Question" below.',
                    actionText: 'Add First Question',
                    onAction: () => _openCreateQuestionDialog(),
                  );
                }

                return RefreshIndicator(
                  onRefresh: () async => ref.invalidate(adminQuestionsProvider),
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: filtered.length,
                    separatorBuilder: (context, index) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final q = filtered[index];
                      return _buildQuestionCard(q);
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuestionCard(QuestionModel q) {
    return Container(
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.borderColor),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: context.brandAccentColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${q.category} • Session ${q.session}',
                  style: AppTextStyles.mono.copyWith(
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                    color: context.brandAccentColor,
                  ),
                ),
              ),
              IconButton(
                icon: Icon(Icons.delete_outline_rounded, color: context.errorColor, size: 20),
                tooltip: 'Delete Question',
                constraints: const BoxConstraints(),
                padding: EdgeInsets.zero,
                onPressed: () => _confirmDeleteQuestion(q),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            q.question,
            style: AppTextStyles.labelBold.copyWith(fontSize: 15),
          ),
          const SizedBox(height: 10),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: q.options.asMap().entries.map((entry) {
              final opt = entry.value;
              final isCorrect = q.isOptionCorrect(entry.key);
              return Padding(
                padding: const EdgeInsets.symmetric(vertical: 2.0),
                child: Row(
                  children: [
                    Icon(
                      isCorrect ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                      size: 16,
                      color: isCorrect ? context.successColor : context.textMutedColor,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        opt,
                        style: AppTextStyles.bodySmall.copyWith(
                          color: isCorrect ? context.successColor : context.textSecondaryColor,
                          fontWeight: isCorrect ? FontWeight.bold : FontWeight.normal,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  void _confirmDeleteQuestion(QuestionModel q) {
    HangbugDialog.confirmDelete(
      context,
      title: 'Delete Question?',
      message: 'Are you sure you want to permanently delete this question from ${q.category}?',
      confirmText: 'Delete Question',
      loadingText: 'Deleting...',
      permanent: true,
      onConfirm: () async {
        final success = await ref
            .read(adminControllerProvider.notifier)
            .deleteQuestion(q.id);
        if (success) {
          AppNotificationService.success(
            title: 'Question deleted',
            message: 'Question deleted successfully.',
          );
        } else {
          AppNotificationService.error(
            title: 'Deletion failed',
            message: 'Failed to delete question.',
          );
          throw Exception('Failed to delete question.');
        }
      },
    );
  }

  void _openCreateQuestionDialog() {
    final formKey = GlobalKey<FormState>();
    final catController = TextEditingController(text: ref.read(adminCategoryFilterProvider) ?? 'JavaScript');
    final sessionController = TextEditingController(text: '1');
    final qTextController = TextEditingController();
    final opt1Controller = TextEditingController();
    final opt2Controller = TextEditingController();
    final opt3Controller = TextEditingController();
    final opt4Controller = TextEditingController();
    int correctIndex = 0;
    bool isSaving = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (sheetCtx) => StatefulBuilder(
        builder: (dialogCtx, setSheetState) => Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 20,
            bottom: MediaQuery.of(sheetCtx).viewInsets.bottom + 20,
          ),
          child: SingleChildScrollView(
            child: Form(
              key: formKey,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Add New Question', style: AppTextStyles.displaySmall.copyWith(fontSize: 18)),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        flex: 2,
                        child: AppTextField(
                          label: 'Category',
                          controller: catController,
                          hint: 'e.g. React',
                          validator: (v) => v?.trim().isEmpty == true ? 'Required' : null,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        flex: 1,
                        child: AppTextField(
                          label: 'Session',
                          controller: sessionController,
                          hint: '1',
                          keyboardType: TextInputType.number,
                          validator: (v) => int.tryParse(v ?? '') == null ? 'Invalid' : null,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  AppTextField(
                    label: 'Question Text',
                    controller: qTextController,
                    hint: 'Type the question here...',
                    maxLines: 3,
                    validator: (v) => v?.trim().isEmpty == true ? 'Required' : null,
                  ),
                  const SizedBox(height: 12),
                  Text('Options (Select correct one):', style: AppTextStyles.labelBold),
                  const SizedBox(height: 8),
                  _buildOptionInput(dialogCtx, 0, opt1Controller, correctIndex, (idx) => setSheetState(() => correctIndex = idx)),
                  const SizedBox(height: 8),
                  _buildOptionInput(dialogCtx, 1, opt2Controller, correctIndex, (idx) => setSheetState(() => correctIndex = idx)),
                  const SizedBox(height: 8),
                  _buildOptionInput(dialogCtx, 2, opt3Controller, correctIndex, (idx) => setSheetState(() => correctIndex = idx)),
                  const SizedBox(height: 8),
                  _buildOptionInput(dialogCtx, 3, opt4Controller, correctIndex, (idx) => setSheetState(() => correctIndex = idx)),
                  const SizedBox(height: 20),
                  AppButton(
                    text: 'Save Question',
                    isLoading: isSaving,
                    onPressed: isSaving
                        ? null
                        : () async {
                            if (!formKey.currentState!.validate()) return;
                            final options = [
                              opt1Controller.text.trim(),
                              opt2Controller.text.trim(),
                              opt3Controller.text.trim(),
                              opt4Controller.text.trim(),
                            ];
                            if (options.any((o) => o.isEmpty)) {
                              AppNotificationService.warning(
                                title: 'Action required',
                                message: 'All 4 options must be filled.',
                              );
                              return;
                            }

                            setSheetState(() => isSaving = true);
                            final success = await ref.read(adminControllerProvider.notifier).createQuestion(
                                  category: catController.text.trim(),
                                  session: int.tryParse(sessionController.text.trim()) ?? 1,
                                  questionText: qTextController.text.trim(),
                                  options: options,
                                  correctAnswer: options[correctIndex],
                                );
                            if (success) {
                              if (sheetCtx.mounted) Navigator.of(sheetCtx).pop();
                              if (mounted) {
                                AppNotificationService.success(
                                  title: 'Question saved!',
                                  message: 'Added to ${catController.text.trim()} question bank.',
                                );
                              }
                            } else {
                              if (dialogCtx.mounted) {
                                setSheetState(() => isSaving = false);
                              }
                              final errMsg = ref.read(adminControllerProvider.notifier).lastErrorMessage ??
                                  'Failed to save question.';
                              if (mounted) {
                                AppNotificationService.error(
                                  title: 'Save failed',
                                  message: errMsg,
                                );
                              }
                            }
                          },
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildOptionInput(
    BuildContext context,
    int index,
    TextEditingController controller,
    int selectedIndex,
    ValueChanged<int> onSelect,
  ) {
    return Row(
      children: [
        IconButton(
          icon: Icon(
            index == selectedIndex
                ? Icons.radio_button_checked_rounded
                : Icons.radio_button_unchecked_rounded,
            color: index == selectedIndex ? context.successColor : context.textMutedColor,
          ),
          tooltip: 'Select as correct answer',
          onPressed: () => onSelect(index),
        ),
        Expanded(
          child: AppTextField(
            label: 'Option ${index + 1}',
            controller: controller,
            hint: 'Option content',
            validator: (v) => v?.trim().isEmpty == true ? 'Required' : null,
          ),
        ),
      ],
    );
  }
}
