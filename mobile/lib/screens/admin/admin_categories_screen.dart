import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../models/admin_models.dart';
import '../../models/category_model.dart';
import '../../providers/admin_provider.dart';
import '../../providers/dashboard_provider.dart';
import '../../services/notification_service.dart';
import '../../widgets/empty_state_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/hangbug_dialog.dart';
import '../../widgets/loading_state_widget.dart';
import '../../widgets/tech_logo_widget.dart';

class AdminCategoriesScreen extends ConsumerWidget {
  const AdminCategoriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final categoriesAsync = ref.watch(categoriesProvider);
    final coverageAsync = ref.watch(adminQuestionCoverageProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Manage Categories'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'Refresh',
            onPressed: () {
              ref.invalidate(categoriesProvider);
              ref.invalidate(adminQuestionCoverageProvider);
            },
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add),
        label: const Text('Add Category'),
        onPressed: () => _openAddCategoryDialog(context, ref),
      ),
      body: categoriesAsync.when(
        loading: () => const LoadingStateWidget(message: 'Loading categories...'),
        error: (err, stack) => ErrorStateWidget(
          message: 'Failed to load categories: ${err.toString()}',
          onRetry: () => ref.invalidate(categoriesProvider),
        ),
        data: (categories) {
          if (categories.isEmpty) {
            return EmptyStateWidget(
              icon: Icons.category_outlined,
              title: 'No Categories',
              description: 'Create your first technology quiz category.',
              actionText: 'Add Category',
              onAction: () => _openAddCategoryDialog(context, ref),
            );
          }

          final coverage = coverageAsync.valueOrNull;
          final hasBanner = coverage != null &&
              (coverage.emptyCount > 0 ||
                  coverage.seedableLowCoverageCategories.isNotEmpty ||
                  coverage.unusedOrDuplicateCount > 0);

          return RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(categoriesProvider);
              ref.invalidate(adminQuestionCoverageProvider);
            },
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: categories.length + (hasBanner ? 1 : 0),
              separatorBuilder: (context, index) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                if (hasBanner && index == 0) {
                  return _buildCoverageHeader(context, ref, coverage);
                }
                final cat = categories[hasBanner ? index - 1 : index];
                return _buildCategoryTile(context, ref, cat);
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildCoverageHeader(
    BuildContext context,
    WidgetRef ref,
    QuestionCoverageSummary coverage,
  ) {
    final seedableCount = coverage.seedableTargetCategories.length;
    final lowCount = coverage.seedableLowCoverageCategories.length;
    final unusedCount = coverage.unusedOrDuplicateCategories.length;
    return Container(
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
          Text(
            '${coverage.emptyCount} Empty Enabled Track(s)${lowCount > 0 ? ' · $lowCount Low (<15 Qs)' : ''}${unusedCount > 0 ? ' · $unusedCount Unused/Duplicate' : ''}',
            style: AppTextStyles.labelBold.copyWith(fontSize: 13.5),
          ),
          const SizedBox(height: 4),
          Text(
            'Seed verified starter packs for high-demand stacks or disable unused/duplicate empty categories.',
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
                  onPressed: () async {
                    final msg = await ref
                        .read(adminControllerProvider.notifier)
                        .seedHighDemandQuestions(
                          onlyEmpty: true,
                          includeLowCoverage: true,
                        );
                    if (context.mounted) {
                      if (msg != null) {
                        AppNotificationService.success(
                          title: 'Starter Packs Seeded',
                          message: msg,
                        );
                      } else {
                        AppNotificationService.error(
                          title: 'Seed Failed',
                          message: 'Failed to populate high-demand questions.',
                        );
                      }
                    }
                  },
                  icon: const Icon(Icons.auto_awesome_rounded, size: 15),
                  label: Text('Seed $seedableCount Packs'),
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
                  onPressed: () async {
                    final msg = await ref
                        .read(adminControllerProvider.notifier)
                        .disableEmptyCategories(onlyNonStarter: true);
                    if (context.mounted) {
                      if (msg != null) {
                        AppNotificationService.success(
                          title: 'Categories Cleaned Up',
                          message: msg,
                        );
                      } else {
                        AppNotificationService.error(
                          title: 'Cleanup Failed',
                          message: 'Failed to disable unused categories.',
                        );
                      }
                    }
                  },
                  icon: const Icon(Icons.visibility_off_outlined, size: 15),
                  label: Text('Disable $unusedCount Unused'),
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
        ],
      ),
    );
  }

  Widget _buildCategoryTile(BuildContext context, WidgetRef ref, CategoryModel cat) {
    return Container(
      decoration: BoxDecoration(
        color: context.cardBgColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: cat.isEnabled ? context.borderColor : context.errorColor.withValues(alpha: 0.35),
        ),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: Opacity(
          opacity: cat.isEnabled ? 1.0 : 0.5,
          child: TechLogoWidget(
            name: cat.name,
            size: 48,
            borderRadius: 12,
            fallbackIconColor:
                cat.isEnabled ? context.brandAccentColor : context.textMutedColor,
          ),
        ),
        title: Row(
          children: [
            Expanded(
              child: Text(
                cat.name,
                style: AppTextStyles.labelBold.copyWith(
                  fontSize: 16,
                  color: cat.isEnabled ? context.textPrimaryColor : context.textSecondaryColor,
                ),
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: cat.isEnabled
                    ? context.successColor.withValues(alpha: 0.14)
                    : context.errorColor.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(6),
              ),
              child: Text(
                cat.isEnabled ? 'ACTIVE' : 'DISABLED',
                style: AppTextStyles.mono.copyWith(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  color: cat.isEnabled ? context.successColor : context.errorColor,
                ),
              ),
            ),
          ],
        ),
        subtitle: Text(
          '${cat.totalQuestions} questions across ${cat.sessions.length} sessions',
          style: AppTextStyles.bodySmall.copyWith(color: context.textSecondaryColor),
        ),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Switch(
              value: cat.isEnabled,
              activeThumbColor: context.brandAccentColor,
              activeTrackColor: context.brandAccentColor.withValues(alpha: 0.38),
              onChanged: (val) async {
                final success = await ref.read(adminControllerProvider.notifier).toggleCategoryStatus(cat.id, val);
                if (context.mounted) {
                  if (success) {
                    AppNotificationService.success(
                      title: 'Category updated',
                      message: 'Category "${cat.name}" is now ${val ? "Enabled" : "Disabled"}.',
                    );
                  } else {
                    AppNotificationService.error(
                      title: 'Update failed',
                      message: 'Failed to update category status.',
                    );
                  }
                }
              },
            ),
            IconButton(
              icon: Icon(Icons.delete_outline_rounded, color: context.errorColor),
              tooltip: 'Delete Category',
              onPressed: () => _confirmDeleteCategory(context, ref, cat),
            ),
          ],
        ),
      ),
    );
  }

  void _confirmDeleteCategory(BuildContext context, WidgetRef ref, CategoryModel cat) {
    HangbugDialog.confirmDelete(
      context,
      title: 'Delete Category?',
      message: 'Are you sure you want to delete this category and all of its questions?',
      itemName: cat.name,
      confirmText: 'Delete Category',
      loadingText: 'Deleting...',
      permanent: true,
      onConfirm: () async {
        final success = await ref
            .read(adminControllerProvider.notifier)
            .deleteCategory(cat.id);
        if (success) {
          AppNotificationService.success(
            title: 'Category deleted',
            message: 'Category "${cat.name}" has been removed.',
          );
        } else {
          AppNotificationService.error(
            title: 'Deletion failed',
            message: 'Failed to delete category.',
          );
          throw Exception('Failed to delete category.');
        }
      },
    );
  }

  void _openAddCategoryDialog(BuildContext context, WidgetRef ref) {
    HangbugDialog.prompt(
      context,
      title: 'Add New Category',
      message: 'Create a new technology track for quizzes and questions.',
      label: 'Category Name',
      hint: 'e.g. Flutter, Docker, TypeScript',
      confirmText: 'Create Category',
      loadingText: 'Creating...',
      validator: (v) =>
          v.trim().isEmpty ? 'Category name is required' : null,
      onSubmit: (value) async {
        final success = await ref
            .read(adminControllerProvider.notifier)
            .createCategory(value);
        if (success) {
          AppNotificationService.success(
            title: 'Category created',
            message: 'New category has been added successfully.',
          );
        } else {
          AppNotificationService.error(
            title: 'Creation failed',
            message: 'Failed to create category.',
          );
          throw Exception('Failed to create category.');
        }
      },
    );
  }
}
