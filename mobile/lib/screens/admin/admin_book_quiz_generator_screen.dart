import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../models/book_quiz_model.dart';
import '../../models/category_model.dart';
import '../../providers/admin_provider.dart';
import '../../providers/book_quiz_provider.dart';
import '../../providers/dashboard_provider.dart';
import '../../services/notification_service.dart';

class AdminBookQuizGeneratorScreen extends ConsumerStatefulWidget {
  const AdminBookQuizGeneratorScreen({super.key});

  @override
  ConsumerState<AdminBookQuizGeneratorScreen> createState() =>
      _AdminBookQuizGeneratorScreenState();
}

class _AdminBookQuizGeneratorScreenState
    extends ConsumerState<AdminBookQuizGeneratorScreen> {
  static const List<String> _extractionStatuses = [
    'uploaded',
    'analyzing_pdf',
    'ocr_processing',
    'detecting_sessions',
  ];

  String? _selectedCategory;
  PlatformFile? _pickedPdf;
  List<BookQuizJobModel> _jobs = const [];
  BookQuizJobModel? _activeJob;
  bool _loadingJobs = true;
  bool _uploading = false;
  int _uploadPercent = 0;
  bool _isExtracting = false;
  bool _isRunningLoop = false;
  bool _actionBusy = false;
  bool _uploadingToDb = false;

  int _runToken = 0;

  @override
  void initState() {
    super.initState();
    Future.microtask(_loadJobs);
  }

  @override
  void dispose() {
    _runToken++;
    super.dispose();
  }

  String _cleanError(Object err) {
    return err.toString().replaceFirst('Exception: ', '').trim();
  }

  String _formatBytes(int bytes) {
    if (bytes <= 0) return '0 B';
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(2)} MB';
  }

  void _upsertJob(BookQuizJobModel job) {
    if (!mounted) return;
    setState(() {
      _activeJob = job;
      final idx = _jobs.indexWhere((j) => j.id == job.id);
      if (idx == -1) {
        _jobs = [job, ..._jobs];
      } else {
        final copy = [..._jobs];
        copy[idx] = job;
        _jobs = copy;
      }
    });
  }

  Future<void> _loadJobs({String? preferredId}) async {
    if (mounted) setState(() => _loadingJobs = true);
    try {
      final list = await ref.read(bookQuizServiceProvider).listJobs();
      if (!mounted) return;
      BookQuizJobModel? nextActive;
      final targetId = preferredId ?? _activeJob?.id;
      if (targetId != null) {
        for (final j in list) {
          if (j.id == targetId) {
            nextActive = j;
            break;
          }
        }
      }
      nextActive ??= list.isNotEmpty ? list.first : null;
      setState(() {
        _jobs = list;
        _activeJob = nextActive;
        _loadingJobs = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() => _loadingJobs = false);
      AppNotificationService.error(
        title: 'Load Error',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _pickPdf() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: const ['pdf'],
        withData: false,
      );
      if (result == null || result.files.isEmpty) return;
      final file = result.files.first;
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        AppNotificationService.warning(
          title: 'Invalid File',
          message: 'Please select a valid .pdf book file.',
        );
        return;
      }
      if (mounted) {
        setState(() => _pickedPdf = file);
      }
    } catch (e) {
      AppNotificationService.error(
        title: 'File Picker Error',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _uploadAndDetect(List<String> categories) async {
    final category = _selectedCategory ??
        (categories.contains('WordPress')
            ? 'WordPress'
            : (categories.isNotEmpty ? categories.first : 'WordPress'));
    final pdf = _pickedPdf;
    if (pdf == null) {
      AppNotificationService.warning(
        title: 'No PDF Selected',
        message: 'Choose a PDF book before starting.',
      );
      return;
    }

    _runToken++;
    setState(() {
      _uploading = true;
      _uploadPercent = 5;
    });

    try {
      final service = ref.read(bookQuizServiceProvider);
      final job = await service.uploadPdf(
        filePath: pdf.path,
        bytes: pdf.bytes,
        fileName: pdf.name,
        fileSize: pdf.size,
        category: category,
        targetPerSession: 50,
        onProgress: (pct) {
          if (mounted) setState(() => _uploadPercent = pct);
        },
      );
      if (!mounted) return;
      setState(() {
        _uploading = false;
        _uploadPercent = 0;
        _pickedPdf = null;
      });
      _upsertJob(job);
      AppNotificationService.info(
        title: 'PDF Uploaded',
        message: 'Extracting book text and detecting sessions...',
      );
      await _runExtractLoop(job.id);
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _uploading = false;
        _uploadPercent = 0;
      });
      AppNotificationService.error(
        title: 'Upload Failed',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _runExtractLoop(String jobId) async {
    final token = ++_runToken;
    if (mounted) setState(() => _isExtracting = true);
    final service = ref.read(bookQuizServiceProvider);

    try {
      while (mounted && _runToken == token) {
        final step = await service.runExtractStep(jobId);
        if (step.job != null) _upsertJob(step.job!);

        if (step.done || !step.needsMoreSteps) {
          if (step.job?.status == 'ready') {
            AppNotificationService.success(
              title: 'Sessions Detected',
              message:
                  'Found ${step.job!.totalSessions} session(s). Ready to generate 50 MCQs per session.',
            );
          }
          break;
        }

        await Future.delayed(Duration(milliseconds: step.locked ? 1200 : 250));
      }
    } catch (e) {
      AppNotificationService.error(
        title: 'Extraction Interrupted',
        message: _cleanError(e),
      );
      try {
        final refreshed = await service.getJobDetails(jobId);
        _upsertJob(refreshed);
      } catch (_) {}
    } finally {
      if (mounted && _runToken == token) {
        setState(() => _isExtracting = false);
      }
    }
  }

  Future<void> _runGenerationLoop(String jobId) async {
    final token = ++_runToken;
    if (mounted) setState(() => _isRunningLoop = true);
    final service = ref.read(bookQuizServiceProvider);

    try {
      while (mounted && _runToken == token) {
        final step = await service.runGenerationStep(jobId);
        if (step.job != null) _upsertJob(step.job!);

        if (step.paused || step.cancelled) break;

        if (step.done || !step.needsMoreSteps) {
          final st = step.job?.status;
          if (st == 'completed') {
            AppNotificationService.success(
              title: 'Generation Completed',
              message:
                  'All ${step.job?.totalSessions ?? 0} sessions generated & AI verified!',
            );
          } else if (st == 'completed_with_errors' || st == 'failed') {
            AppNotificationService.warning(
              title: 'Action Needed',
              message: step.message.isNotEmpty
                  ? step.message
                  : 'Some sessions failed. You can retry failed sessions individually.',
            );
          }
          break;
        }

        if (step.rateLimited) {
          final waitSecs = step.retryAfterSeconds.clamp(2, 30);
          await Future.delayed(Duration(seconds: waitSecs));
          continue;
        }

        await Future.delayed(Duration(milliseconds: step.locked ? 1200 : 300));
      }
    } catch (e) {
      AppNotificationService.error(
        title: 'Generation Interrupted',
        message: _cleanError(e),
      );
      try {
        final refreshed = await service.getJobDetails(jobId);
        _upsertJob(refreshed);
      } catch (_) {}
    } finally {
      if (mounted && _runToken == token) {
        setState(() => _isRunningLoop = false);
      }
    }
  }

  Future<void> _handleStart() async {
    final job = _activeJob;
    if (job == null) return;
    setState(() => _actionBusy = true);
    try {
      final updated =
          await ref.read(bookQuizServiceProvider).startGeneration(job.id);
      _upsertJob(updated);
      if (mounted) setState(() => _actionBusy = false);
      await _runGenerationLoop(job.id);
    } catch (e) {
      if (mounted) setState(() => _actionBusy = false);
      AppNotificationService.error(
        title: 'Start Failed',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _handlePause() async {
    final job = _activeJob;
    if (job == null) return;
    _runToken++;
    setState(() {
      _isRunningLoop = false;
      _isExtracting = false;
      _actionBusy = true;
    });
    try {
      final updated =
          await ref.read(bookQuizServiceProvider).pauseGeneration(job.id);
      _upsertJob(updated);
      AppNotificationService.info(
        title: 'Paused',
        message: 'Progress saved cleanly in MongoDB.',
      );
    } catch (e) {
      AppNotificationService.error(
        title: 'Pause Failed',
        message: _cleanError(e),
      );
    } finally {
      if (mounted) setState(() => _actionBusy = false);
    }
  }

  Future<void> _handleResume() async {
    final job = _activeJob;
    if (job == null) return;
    if (_extractionStatuses.contains(job.status) ||
        (job.status == 'paused' && job.totalSessions == 0)) {
      await _runExtractLoop(job.id);
      return;
    }
    setState(() => _actionBusy = true);
    try {
      final updated =
          await ref.read(bookQuizServiceProvider).resumeGeneration(job.id);
      _upsertJob(updated);
      if (mounted) setState(() => _actionBusy = false);
      await _runGenerationLoop(job.id);
    } catch (e) {
      if (mounted) setState(() => _actionBusy = false);
      AppNotificationService.error(
        title: 'Resume Failed',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _handleRetrySession(int sessionNumber) async {
    final job = _activeJob;
    if (job == null) return;
    setState(() => _actionBusy = true);
    try {
      final updated = await ref
          .read(bookQuizServiceProvider)
          .retrySession(job.id, sessionNumber);
      _upsertJob(updated);
      if (mounted) setState(() => _actionBusy = false);
      await _runGenerationLoop(job.id);
    } catch (e) {
      if (mounted) setState(() => _actionBusy = false);
      AppNotificationService.error(
        title: 'Retry Failed',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _handleCancel() async {
    final job = _activeJob;
    if (job == null) return;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Cancel Processing?'),
        content: Text(
          'Stop remaining generation for "${job.fileName}"? Questions already generated or uploaded stay preserved.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Keep Running'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
            child: const Text('Cancel Job'),
          ),
        ],
      ),
    );
    if (ok != true) return;

    _runToken++;
    setState(() {
      _isRunningLoop = false;
      _isExtracting = false;
      _actionBusy = true;
    });

    try {
      final updated =
          await ref.read(bookQuizServiceProvider).cancelProcessing(job.id);
      _upsertJob(updated);
      AppNotificationService.info(
        title: 'Cancelled',
        message: 'Processing stopped cleanly.',
      );
    } catch (e) {
      AppNotificationService.error(
        title: 'Cancel Failed',
        message: _cleanError(e),
      );
    } finally {
      if (mounted) setState(() => _actionBusy = false);
    }
  }

  Future<void> _handleDeleteJob(BookQuizJobModel job) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete Staging Job?'),
        content: Text(
          'Remove staging job for "${job.fileName}"? Questions already saved in MongoDB Question Bank will NOT be deleted.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (ok != true) return;

    if (_activeJob?.id == job.id) {
      _runToken++;
      _isRunningLoop = false;
      _isExtracting = false;
    }

    try {
      await ref.read(bookQuizServiceProvider).deleteJob(job.id);
      if (!mounted) return;
      setState(() {
        _jobs = _jobs.where((j) => j.id != job.id).toList();
        if (_activeJob?.id == job.id) {
          _activeJob = _jobs.isNotEmpty ? _jobs.first : null;
        }
      });
      AppNotificationService.success(
        title: 'Deleted',
        message: 'Staging job removed.',
      );
    } catch (e) {
      AppNotificationService.error(
        title: 'Delete Failed',
        message: _cleanError(e),
      );
    }
  }

  Future<void> _handleUploadToDb({dynamic sessionNumber = 'all'}) async {
    final job = _activeJob;
    if (job == null) return;
    final scope = sessionNumber == 'all'
        ? 'all approved questions'
        : 'approved questions from Session $sessionNumber';
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Upload Approved Questions?'),
        content: Text(
          'Insert $scope directly into the existing "${job.category}" Question Bank? Duplicates are prevented automatically.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Upload to Question Bank'),
          ),
        ],
      ),
    );
    if (ok != true) return;

    setState(() => _uploadingToDb = true);
    try {
      final res = await ref
          .read(bookQuizServiceProvider)
          .uploadApprovedQuestions(job.id, sessionNumber: sessionNumber);
      if (res.job != null) _upsertJob(res.job!);
      ref.invalidate(categoriesProvider);
      ref.invalidate(adminQuestionsProvider);
      ref.invalidate(adminDashboardProvider);
      AppNotificationService.success(
        title: 'Uploaded to Question Bank',
        message:
            'Saved ${res.uploaded} question(s) to ${res.category}'
            '${res.skippedDuplicates > 0 ? ' (${res.skippedDuplicates} duplicates skipped)' : ''}.',
      );
    } catch (e) {
      AppNotificationService.error(
        title: 'Database Upload Failed',
        message: _cleanError(e),
      );
    } finally {
      if (mounted) setState(() => _uploadingToDb = false);
    }
  }

  void _openPreviewSheet({String initialSession = 'all'}) {
    final job = _activeJob;
    if (job == null) return;
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: context.cardBgColor,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => _BookQuizPreviewSheet(
        job: job,
        initialSession: initialSession,
        onQuestionUpdated: () => _loadJobs(preferredId: job.id),
        onUploadApproved: (s) async {
          Navigator.pop(ctx);
          await _handleUploadToDb(sessionNumber: s);
        },
      ),
    );
  }

  Color _statusColor(BuildContext context, String status) {
    switch (status) {
      case 'completed':
      case 'verified':
      case 'uploaded':
      case 'ready':
        return context.successColor;
      case 'failed':
      case 'issues_found':
        return context.errorColor;
      case 'processing':
      case 'analyzing_pdf':
      case 'ocr_processing':
      case 'detecting_sessions':
      case 'in_progress':
      case 'partial':
      case 'completed_with_errors':
        return context.warningColor;
      default:
        return context.textSecondaryColor;
    }
  }

  String _humanStatus(String status) {
    return status.replaceAll('_', ' ').toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    final catsAsync = ref.watch(categoriesProvider);
    final categoryNames = catsAsync.maybeWhen(
      data: (List<CategoryModel> list) {
        final names = list.map((c) => c.name).toSet().toList();
        return names.isNotEmpty ? names : const ['WordPress'];
      },
      orElse: () => const ['WordPress'],
    );

    final effectiveCategory =
        (_selectedCategory != null && categoryNames.contains(_selectedCategory))
            ? _selectedCategory!
            : (categoryNames.contains('WordPress')
                ? 'WordPress'
                : categoryNames.first);

    final job = _activeJob;
    final failedSession = job?.firstFailedSession;

    return Scaffold(
      backgroundColor: context.scaffoldBgColor,
      appBar: AppBar(
        title: const Text('PDF Book Quiz Generator'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'Refresh Jobs',
            onPressed: () => _loadJobs(preferredId: job?.id),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => _loadJobs(preferredId: job?.id),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Upload Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: context.cardBgColor,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: context.borderColor),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '1. Upload PDF Book & Category',
                    style: AppTextStyles.displaySmall.copyWith(
                      fontSize: 16,
                      color: context.textPrimaryColor,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Generates 50 verified MCQs per detected session (40% Easy, 40% Medium, 20% Hard).',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: context.textSecondaryColor,
                    ),
                  ),
                  const SizedBox(height: 14),
                  DropdownButtonFormField<String>(
                    key: ValueKey('cat_$effectiveCategory'),
                    initialValue: effectiveCategory,
                    decoration: InputDecoration(
                      labelText: 'Target Category / Technology',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    items: categoryNames
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (_uploading || _isExtracting)
                        ? null
                        : (val) => setState(() => _selectedCategory = val),
                  ),
                  const SizedBox(height: 12),
                  InkWell(
                    onTap: (_uploading || _isExtracting) ? null : _pickPdf,
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(12),
                        color: context.mutedBgColor,
                        border: Border.all(
                          color: _pickedPdf != null
                              ? AppColors.accent
                              : context.borderColor,
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.picture_as_pdf_rounded,
                            color: _pickedPdf != null
                                ? AppColors.accent
                                : context.textSecondaryColor,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _pickedPdf?.name ?? 'Tap to select a PDF book (.pdf)',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: AppTextStyles.bodyMedium.copyWith(
                                    fontWeight: FontWeight.w600,
                                    color: context.textPrimaryColor,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  _pickedPdf != null
                                      ? _formatBytes(_pickedPdf!.size)
                                      : 'Supports searchable & scanned PDFs up to 50 MB',
                                  style: AppTextStyles.bodySmall.copyWith(
                                    color: context.textSecondaryColor,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (_uploading) ...[
                    const SizedBox(height: 12),
                    LinearProgressIndicator(value: _uploadPercent / 100),
                    const SizedBox(height: 4),
                    Text(
                      'Uploading PDF chunks... $_uploadPercent%',
                      style: AppTextStyles.bodySmall.copyWith(
                        color: context.textSecondaryColor,
                      ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: (_uploading || _isExtracting || _pickedPdf == null)
                          ? null
                          : () => _uploadAndDetect(categoryNames),
                      icon: (_uploading || _isExtracting)
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.upload_file_rounded),
                      label: Text(
                        _uploading
                            ? 'Uploading ($_uploadPercent%)...'
                            : _isExtracting
                                ? 'Detecting Sessions...'
                                : 'Upload PDF & Detect Sessions',
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Recent Jobs Strip
            if (_loadingJobs && _jobs.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 20),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_jobs.isNotEmpty) ...[
              Text(
                'Processing Jobs (${_jobs.length})',
                style: AppTextStyles.labelBold.copyWith(
                  color: context.textSecondaryColor,
                ),
              ),
              const SizedBox(height: 8),
              SizedBox(
                height: 76,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: _jobs.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 10),
                  itemBuilder: (ctx, i) {
                    final item = _jobs[i];
                    final selected = _activeJob?.id == item.id;
                    return InkWell(
                      onTap: () {
                        if (_activeJob?.id != item.id) {
                          _runToken++;
                          setState(() {
                            _isRunningLoop = false;
                            _isExtracting = false;
                            _activeJob = item;
                          });
                        }
                      },
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        width: 240,
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(12),
                          color: selected
                              ? AppColors.accent.withValues(alpha: 0.12)
                              : context.cardBgColor,
                          border: Border.all(
                            color: selected ? AppColors.accent : context.borderColor,
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Text(
                                    item.fileName,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: AppTextStyles.bodySmall.copyWith(
                                      fontWeight: FontWeight.w700,
                                      color: context.textPrimaryColor,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    '${item.category} • ${item.totalQuestionsVerified}/${item.totalTargetQuestions}',
                                    style: AppTextStyles.bodySmall.copyWith(
                                      fontSize: 11,
                                      color: context.textSecondaryColor,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete_outline, size: 18),
                              color: context.errorColor,
                              onPressed: () => _handleDeleteJob(item),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Active Job Processing Dashboard
            if (job != null) ...[
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: context.cardBgColor,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: context.borderColor),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                job.fileName,
                                style: AppTextStyles.displaySmall.copyWith(
                                  fontSize: 15,
                                  color: context.textPrimaryColor,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '${job.category} • ${job.totalPages} pages • AI: ${job.aiProvider.isEmpty ? 'server' : job.aiProvider}',
                                style: AppTextStyles.bodySmall.copyWith(
                                  color: context.textSecondaryColor,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(20),
                            color: _statusColor(context, job.status)
                                .withValues(alpha: 0.15),
                          ),
                          child: Text(
                            _humanStatus(job.status),
                            style: AppTextStyles.labelBold.copyWith(
                              fontSize: 10,
                              color: _statusColor(context, job.status),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Summary Metrics
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        _MetricChip(
                          label: 'Sessions',
                          value: '${job.totalSessions}',
                        ),
                        _MetricChip(
                          label: 'Generated',
                          value:
                              '${job.totalQuestionsVerified}/${job.totalTargetQuestions}',
                        ),
                        _MetricChip(
                          label: 'Regenerated',
                          value: '${job.totalQuestionsRejected}',
                        ),
                        _MetricChip(
                          label: 'DB Status',
                          value:
                              '${job.totalQuestionsUploaded} (${_humanStatus(job.uploadStatus)})',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          _isRunningLoop || _isExtracting
                              ? 'Live processing active...'
                              : 'Processing Progress',
                          style: AppTextStyles.bodySmall.copyWith(
                            fontWeight: FontWeight.w600,
                            color: context.textPrimaryColor,
                          ),
                        ),
                        Text(
                          '${job.progressPercent}%',
                          style: AppTextStyles.bodySmall.copyWith(
                            fontWeight: FontWeight.w700,
                            color: AppColors.accent,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    LinearProgressIndicator(
                      value: (job.progressPercent.clamp(0, 100)) / 100.0,
                      minHeight: 7,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    if (job.stageMessage.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(
                        job.stageMessage,
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textSecondaryColor,
                        ),
                      ),
                    ],
                    if (job.lastError.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: context.errorBgColor,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          job.lastError,
                          style: AppTextStyles.bodySmall.copyWith(
                            color: context.errorColor,
                          ),
                        ),
                      ),
                    ],

                    const SizedBox(height: 14),

                    // 7 Required Action Controls
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        FilledButton.icon(
                          onPressed: (_actionBusy ||
                                  _isExtracting ||
                                  _isRunningLoop ||
                                  job.status != 'ready' ||
                                  job.totalSessions == 0)
                              ? null
                              : _handleStart,
                          icon: const Icon(Icons.play_arrow_rounded, size: 18),
                          label: const Text('Start Generation'),
                        ),
                        OutlinedButton.icon(
                          onPressed: (_actionBusy ||
                                  (!_isRunningLoop &&
                                      !_isExtracting &&
                                      job.status != 'processing' &&
                                      !_extractionStatuses.contains(job.status)))
                              ? null
                              : _handlePause,
                          icon: const Icon(Icons.pause_rounded, size: 18),
                          label: const Text('Pause Generation'),
                        ),
                        OutlinedButton.icon(
                          onPressed: (_actionBusy ||
                                  _isRunningLoop ||
                                  _isExtracting ||
                                  ![
                                    'paused',
                                    'processing',
                                    ..._extractionStatuses,
                                  ].contains(job.status))
                              ? null
                              : _handleResume,
                          icon: const Icon(Icons.play_circle_outline, size: 18),
                          label: const Text('Resume Generation'),
                        ),
                        OutlinedButton.icon(
                          onPressed: (_actionBusy ||
                                  _isRunningLoop ||
                                  failedSession == null)
                              ? null
                              : () => _handleRetrySession(
                                    failedSession.sessionNumber,
                                  ),
                          icon: const Icon(Icons.refresh_rounded, size: 18),
                          label: Text(
                            failedSession != null
                                ? 'Retry Failed Session (${failedSession.sessionNumber})'
                                : 'Retry Failed Session',
                          ),
                        ),
                        OutlinedButton.icon(
                          onPressed: job.totalQuestionsVerified == 0
                              ? null
                              : () => _openPreviewSheet(),
                          icon: const Icon(Icons.visibility_rounded, size: 18),
                          label: Text(
                            'Preview Questions (${job.totalQuestionsVerified})',
                          ),
                        ),
                        FilledButton.icon(
                          onPressed: (_uploadingToDb ||
                                  job.pendingUploadCount == 0)
                              ? null
                              : () => _handleUploadToDb(),
                          style: FilledButton.styleFrom(
                            backgroundColor: AppColors.success,
                          ),
                          icon: const Icon(Icons.cloud_upload_rounded, size: 18),
                          label: Text(
                            'Upload Approved Questions (${job.pendingUploadCount})',
                          ),
                        ),
                        TextButton.icon(
                          onPressed: (_actionBusy ||
                                  ![
                                    'uploading',
                                    ..._extractionStatuses,
                                    'ready',
                                    'processing',
                                    'paused',
                                  ].contains(job.status))
                              ? null
                              : _handleCancel,
                          icon: Icon(
                            Icons.cancel_outlined,
                            size: 18,
                            color: context.errorColor,
                          ),
                          label: Text(
                            'Cancel Processing',
                            style: TextStyle(color: context.errorColor),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Session-wise Progress Cards
              Text(
                'Session-Wise Progress (${job.sessions.length} Sessions)',
                style: AppTextStyles.displaySmall.copyWith(
                  fontSize: 16,
                  color: context.textPrimaryColor,
                ),
              ),
              const SizedBox(height: 10),
              if (job.sessions.isEmpty)
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: context.cardBgColor,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: context.borderColor),
                  ),
                  child: Text(
                    (_isExtracting || _extractionStatuses.contains(job.status))
                        ? 'Detecting sessions and chapters from uploaded PDF...'
                        : 'No sessions detected yet.',
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: context.textSecondaryColor,
                    ),
                  ),
                )
              else
                ...job.sessions.map(
                  (s) => Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: context.cardBgColor,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: context.borderColor),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Session ${s.sessionNumber}: ${s.title}',
                                    style: AppTextStyles.bodyMedium.copyWith(
                                      fontWeight: FontWeight.w700,
                                      color: context.textPrimaryColor,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    'Pages ${s.startPage}-${s.endPage}'
                                    '${s.topics.isNotEmpty ? ' • ${s.topics.take(2).join(', ')}' : ''}',
                                    style: AppTextStyles.bodySmall.copyWith(
                                      color: context.textSecondaryColor,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 3,
                              ),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(8),
                                color: _statusColor(context, s.status)
                                    .withValues(alpha: 0.14),
                              ),
                              child: Text(
                                '${s.verifiedCount}/${s.targetCount} • ${_humanStatus(s.status)}',
                                style: AppTextStyles.labelBold.copyWith(
                                  fontSize: 10,
                                  color: _statusColor(context, s.status),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 12,
                          runSpacing: 4,
                          children: [
                            Text(
                              'E:${s.easyCount} • M:${s.mediumCount} • H:${s.hardCount}',
                              style: AppTextStyles.bodySmall.copyWith(
                                color: context.textSecondaryColor,
                              ),
                            ),
                            Text(
                              'Verify: ${_humanStatus(s.verificationStatus)}',
                              style: AppTextStyles.bodySmall.copyWith(
                                color: _statusColor(
                                  context,
                                  s.verificationStatus,
                                ),
                              ),
                            ),
                            Text(
                              'DB: ${s.uploadedCount}/${s.approvedCount}',
                              style: AppTextStyles.bodySmall.copyWith(
                                color: _statusColor(context, s.uploadStatus),
                              ),
                            ),
                          ],
                        ),
                        if (s.lastError.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(
                            s.lastError,
                            style: AppTextStyles.bodySmall.copyWith(
                              color: context.errorColor,
                            ),
                          ),
                        ],
                        const SizedBox(height: 8),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            if (s.status == 'failed')
                              TextButton.icon(
                                onPressed: (_isRunningLoop || _actionBusy)
                                    ? null
                                    : () => _handleRetrySession(
                                          s.sessionNumber,
                                        ),
                                icon: const Icon(Icons.refresh_rounded, size: 16),
                                label: const Text('Retry'),
                              ),
                            if (s.verifiedCount > 0)
                              TextButton.icon(
                                onPressed: () => _openPreviewSheet(
                                  initialSession: s.sessionNumber.toString(),
                                ),
                                icon: const Icon(Icons.visibility, size: 16),
                                label: const Text('Preview'),
                              ),
                            if (s.hasUnuploadedApproved)
                              TextButton.icon(
                                onPressed: _uploadingToDb
                                    ? null
                                    : () => _handleUploadToDb(
                                          sessionNumber: s.sessionNumber,
                                        ),
                                icon: const Icon(
                                  Icons.cloud_upload_outlined,
                                  size: 16,
                                ),
                                label: const Text('Upload'),
                              ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}

class _MetricChip extends StatelessWidget {
  final String label;
  final String value;

  const _MetricChip({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: context.mutedBgColor,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: context.borderColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: AppTextStyles.bodySmall.copyWith(
              fontSize: 10,
              color: context.textSecondaryColor,
            ),
          ),
          Text(
            value,
            style: AppTextStyles.bodySmall.copyWith(
              fontWeight: FontWeight.w700,
              color: context.textPrimaryColor,
            ),
          ),
        ],
      ),
    );
  }
}

class _BookQuizPreviewSheet extends ConsumerStatefulWidget {
  final BookQuizJobModel job;
  final String initialSession;
  final Future<void> Function() onQuestionUpdated;
  final Future<void> Function(dynamic sessionNumber) onUploadApproved;

  const _BookQuizPreviewSheet({
    required this.job,
    required this.initialSession,
    required this.onQuestionUpdated,
    required this.onUploadApproved,
  });

  @override
  ConsumerState<_BookQuizPreviewSheet> createState() =>
      _BookQuizPreviewSheetState();
}

class _BookQuizPreviewSheetState extends ConsumerState<_BookQuizPreviewSheet> {
  late String _sessionFilter;
  String _difficultyFilter = 'all';
  String _approvedFilter = 'all';
  final TextEditingController _searchController = TextEditingController();
  List<BookQuizStagedQuestionModel> _questions = const [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _sessionFilter = widget.initialSession;
    _fetchQuestions();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _fetchQuestions() async {
    setState(() => _loading = true);
    try {
      final list = await ref.read(bookQuizServiceProvider).getJobQuestions(
            widget.job.id,
            session: _sessionFilter,
            difficulty: _difficultyFilter,
            approved: _approvedFilter,
            search: _searchController.text,
          );
      if (!mounted) return;
      setState(() {
        _questions = list;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() => _loading = false);
      AppNotificationService.error(
        title: 'Preview Error',
        message: e.toString().replaceFirst('Exception: ', ''),
      );
    }
  }

  Future<void> _toggleApprove(BookQuizStagedQuestionModel q) async {
    try {
      final updated =
          await ref.read(bookQuizServiceProvider).updateStagedQuestion(
        widget.job.id,
        q.sessionNumber,
        q.uid,
        {'approved': !q.approved},
      );
      if (!mounted) return;
      setState(() {
        _questions =
            _questions.map((x) => x.uid == q.uid ? updated : x).toList();
      });
      await widget.onQuestionUpdated();
    } catch (e) {
      AppNotificationService.error(
        title: 'Update Failed',
        message: e.toString().replaceFirst('Exception: ', ''),
      );
    }
  }

  Future<void> _editQuestionDialog(BookQuizStagedQuestionModel q) async {
    final qCtrl = TextEditingController(text: q.questionText);
    final expCtrl = TextEditingController(text: q.explanation);
    final topicCtrl = TextEditingController(text: q.topic);
    final pageCtrl = TextEditingController(text: q.sourcePage);
    final optCtrls = List.generate(
      4,
      (i) => TextEditingController(text: i < q.options.length ? q.options[i] : ''),
    );
    String diff = q.difficulty;
    int correctIdx = q.options.indexOf(q.correctAnswer);
    if (correctIdx < 0) correctIdx = 0;

    final saved = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDlgState) => AlertDialog(
          title: const Text('Edit Question'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: qCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(labelText: 'Question Text'),
                ),
                const SizedBox(height: 8),
                for (int i = 0; i < 4; i++)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 6),
                    child: TextField(
                      controller: optCtrls[i],
                      decoration: InputDecoration(
                        labelText: 'Option ${String.fromCharCode(65 + i)}',
                      ),
                    ),
                  ),
                DropdownButtonFormField<int>(
                  key: ValueKey('corr_$correctIdx'),
                  initialValue: correctIdx,
                  decoration: const InputDecoration(labelText: 'Correct Option'),
                  items: List.generate(
                    4,
                    (i) => DropdownMenuItem(
                      value: i,
                      child: Text('Option ${String.fromCharCode(65 + i)}'),
                    ),
                  ),
                  onChanged: (v) {
                    if (v != null) setDlgState(() => correctIdx = v);
                  },
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: expCtrl,
                  maxLines: 2,
                  decoration: const InputDecoration(labelText: 'Explanation'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: topicCtrl,
                  decoration: const InputDecoration(labelText: 'Topic'),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        key: ValueKey('diff_$diff'),
                        initialValue: ['Easy', 'Medium', 'Hard'].contains(diff)
                            ? diff
                            : 'Medium',
                        decoration:
                            const InputDecoration(labelText: 'Difficulty'),
                        items: const ['Easy', 'Medium', 'Hard']
                            .map((d) => DropdownMenuItem(value: d, child: Text(d)))
                            .toList(),
                        onChanged: (v) {
                          if (v != null) setDlgState(() => diff = v);
                        },
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: pageCtrl,
                        decoration:
                            const InputDecoration(labelText: 'Source Page'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(ctx, true),
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );

    if (saved != true) {
      qCtrl.dispose();
      expCtrl.dispose();
      topicCtrl.dispose();
      pageCtrl.dispose();
      for (final c in optCtrls) {
        c.dispose();
      }
      return;
    }

    try {
      final opts = optCtrls.map((c) => c.text.trim()).toList();
      final updated =
          await ref.read(bookQuizServiceProvider).updateStagedQuestion(
        widget.job.id,
        q.sessionNumber,
        q.uid,
        {
          'question_text': qCtrl.text.trim(),
          'options': opts,
          'correct_answer': opts[correctIdx],
          'explanation': expCtrl.text.trim(),
          'topic': topicCtrl.text.trim(),
          'difficulty': diff,
          'source_page': pageCtrl.text.trim(),
        },
      );
      if (!mounted) return;
      setState(() {
        _questions =
            _questions.map((x) => x.uid == q.uid ? updated : x).toList();
      });
      await widget.onQuestionUpdated();
      AppNotificationService.success(
        title: 'Saved',
        message: 'Question updated.',
      );
    } catch (e) {
      AppNotificationService.error(
        title: 'Save Failed',
        message: e.toString().replaceFirst('Exception: ', ''),
      );
    } finally {
      qCtrl.dispose();
      expCtrl.dispose();
      topicCtrl.dispose();
      pageCtrl.dispose();
      for (final c in optCtrls) {
        c.dispose();
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: MediaQuery.of(context).size.height * 0.88,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 10, 10),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Preview Questions — ${widget.job.category}',
                        style: AppTextStyles.displaySmall.copyWith(
                          fontSize: 16,
                          color: context.textPrimaryColor,
                        ),
                      ),
                      Text(
                        '${_questions.length} staged question(s)',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: context.textSecondaryColor,
                        ),
                      ),
                    ],
                  ),
                ),
                FilledButton.icon(
                  onPressed: _questions.isEmpty
                      ? null
                      : () => widget.onUploadApproved(_sessionFilter),
                  icon: const Icon(Icons.cloud_upload_outlined, size: 16),
                  label: const Text('Upload'),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    key: ValueKey('sess_$_sessionFilter'),
                    initialValue: _sessionFilter,
                    isDense: true,
                    decoration: const InputDecoration(labelText: 'Session'),
                    items: [
                      const DropdownMenuItem(
                        value: 'all',
                        child: Text('All Sessions'),
                      ),
                      ...widget.job.sessions.map(
                        (s) => DropdownMenuItem(
                          value: s.sessionNumber.toString(),
                          child: Text('Session ${s.sessionNumber}'),
                        ),
                      ),
                    ],
                    onChanged: (v) {
                      if (v != null) {
                        setState(() => _sessionFilter = v);
                        _fetchQuestions();
                      }
                    },
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    key: ValueKey('fdiff_$_difficultyFilter'),
                    initialValue: _difficultyFilter,
                    isDense: true,
                    decoration: const InputDecoration(labelText: 'Difficulty'),
                    items: const [
                      DropdownMenuItem(value: 'all', child: Text('All')),
                      DropdownMenuItem(value: 'Easy', child: Text('Easy')),
                      DropdownMenuItem(value: 'Medium', child: Text('Medium')),
                      DropdownMenuItem(value: 'Hard', child: Text('Hard')),
                    ],
                    onChanged: (v) {
                      if (v != null) {
                        setState(() => _difficultyFilter = v);
                        _fetchQuestions();
                      }
                    },
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _searchController,
                    decoration: const InputDecoration(
                      hintText: 'Search question or topic...',
                      isDense: true,
                      prefixIcon: Icon(Icons.search, size: 18),
                    ),
                    onSubmitted: (_) => _fetchQuestions(),
                  ),
                ),
                const SizedBox(width: 8),
                DropdownButton<String>(
                  value: _approvedFilter,
                  items: const [
                    DropdownMenuItem(value: 'all', child: Text('All')),
                    DropdownMenuItem(value: 'true', child: Text('Approved')),
                    DropdownMenuItem(value: 'false', child: Text('Excluded')),
                  ],
                  onChanged: (v) {
                    if (v != null) {
                      setState(() => _approvedFilter = v);
                      _fetchQuestions();
                    }
                  },
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _questions.isEmpty
                    ? Center(
                        child: Text(
                          'No questions match filters.',
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: context.textSecondaryColor,
                          ),
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: _questions.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 10),
                        itemBuilder: (ctx, i) {
                          final q = _questions[i];
                          return Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: context.mutedBgColor,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: q.approved
                                    ? context.borderColor
                                    : context.errorColor.withValues(alpha: 0.5),
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        'S${q.sessionNumber} • ${q.difficulty}'
                                        '${q.sourcePage.isNotEmpty ? ' • p.${q.sourcePage}' : ''}'
                                        '${q.topic.isNotEmpty ? ' • ${q.topic}' : ''}',
                                        style: AppTextStyles.labelBold.copyWith(
                                          fontSize: 10,
                                          color: AppColors.accent,
                                        ),
                                      ),
                                    ),
                                    if (!q.uploaded) ...[
                                      IconButton(
                                        icon: const Icon(Icons.edit, size: 17),
                                        onPressed: () =>
                                            _editQuestionDialog(q),
                                      ),
                                      TextButton(
                                        onPressed: () => _toggleApprove(q),
                                        child: Text(
                                          q.approved ? 'Exclude' : 'Approve',
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: q.approved
                                                ? context.errorColor
                                                : context.successColor,
                                          ),
                                        ),
                                      ),
                                    ] else
                                      Text(
                                        'SAVED',
                                        style: AppTextStyles.labelBold.copyWith(
                                          fontSize: 10,
                                          color: context.successColor,
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  q.questionText,
                                  style: AppTextStyles.bodyMedium.copyWith(
                                    fontWeight: FontWeight.w600,
                                    color: context.textPrimaryColor,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                ...q.options.asMap().entries.map((e) {
                                  final isRight = e.value == q.correctAnswer;
                                  return Padding(
                                    padding: const EdgeInsets.only(bottom: 3),
                                    child: Text(
                                      '${String.fromCharCode(65 + e.key)}. ${e.value}',
                                      style: AppTextStyles.bodySmall.copyWith(
                                        fontWeight: isRight
                                            ? FontWeight.w700
                                            : FontWeight.normal,
                                        color: isRight
                                            ? context.successColor
                                            : context.textSecondaryColor,
                                      ),
                                    ),
                                  );
                                }),
                                const SizedBox(height: 4),
                                Text(
                                  'Why: ${q.explanation}',
                                  style: AppTextStyles.bodySmall.copyWith(
                                    fontStyle: FontStyle.italic,
                                    color: context.textSecondaryColor,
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
}
