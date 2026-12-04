import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../providers/admin_provider.dart';
import '../../services/notification_service.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';

class AdminAiGeneratorScreen extends ConsumerStatefulWidget {
  final String? initialTopic;
  final int? initialCount;

  const AdminAiGeneratorScreen({
    super.key,
    this.initialTopic,
    this.initialCount,
  });

  @override
  ConsumerState<AdminAiGeneratorScreen> createState() => _AdminAiGeneratorScreenState();
}

class _AdminAiGeneratorScreenState extends ConsumerState<AdminAiGeneratorScreen> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _topicController;
  final _sessionController = TextEditingController(text: '1');
  late int _questionCount;
  bool _isGenerating = false;
  String? _successMessage;

  @override
  void initState() {
    super.initState();
    final trimmedTopic = widget.initialTopic?.trim() ?? '';
    _topicController = TextEditingController(
      text: trimmedTopic.isNotEmpty ? trimmedTopic : 'JavaScript',
    );
    final rawCount = widget.initialCount ?? 10;
    _questionCount = rawCount.clamp(1, 20);
  }

  @override
  void dispose() {
    _topicController.disposeDisposeSafe();
    _sessionController.disposeDisposeSafe();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final coverageAsync = ref.watch(adminQuestionCoverageProvider);
    final gapTracks = coverageAsync.valueOrNull?.combinedGapCategories
            .where((c) => !c.isDuplicateAlias)
            .take(12)
            .toList() ??
        const [];
    return Scaffold(
      appBar: AppBar(
        title: const Text('AI Question Generator'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero Banner
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF673AB7), Color(0xFF512DA8)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF673AB7).withValues(alpha: 0.3),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.15),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.auto_awesome_rounded,
                        color: Colors.white,
                        size: 30,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'AI-Powered Generation',
                            style: AppTextStyles.displaySmall.copyWith(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Generate production-grade MCQs directly into the question database.',
                            style: AppTextStyles.bodySmall.copyWith(
                              color: Colors.white.withValues(alpha: 0.9),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Topic Input
              AppTextField(
                label: 'Technology / Topic',
                controller: _topicController,
                hint: 'e.g. CSS, TypeScript, Flutter, Docker, SQL',
                prefixIcon: const Icon(Icons.code_rounded),
                validator: (v) => v?.trim().isEmpty == true ? 'Topic is required' : null,
              ),

              if (gapTracks.isNotEmpty) ...[
                const SizedBox(height: 10),
                Text(
                  'Quick-fill empty or low-coverage tracks:',
                  style: AppTextStyles.bodySmall.copyWith(
                    color: context.textSecondaryColor,
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: gapTracks.map((item) {
                    return ActionChip(
                      label: Text(
                        '${item.name} (${item.questionCount} Qs)',
                        style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600),
                      ),
                      onPressed: () {
                        setState(() {
                          _topicController.text = item.name;
                          if (_questionCount < 15) _questionCount = 15;
                        });
                      },
                    );
                  }).toList(),
                ),
              ],

              const SizedBox(height: 16),

              // Session Number
              AppTextField(
                label: 'Session Number',
                controller: _sessionController,
                hint: '1',
                keyboardType: TextInputType.number,
                prefixIcon: const Icon(Icons.pin_rounded),
                validator: (v) {
                  final parsed = int.tryParse(v?.trim() ?? '');
                  if (parsed == null || parsed < 1) return 'Must be a positive number';
                  return null;
                },
              ),

              const SizedBox(height: 20),

              // Question Count Slider
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Questions to Generate', style: AppTextStyles.labelBold),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: context.brandAccentColor.withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      '$_questionCount questions',
                      style: AppTextStyles.mono.copyWith(
                        fontWeight: FontWeight.bold,
                        color: context.brandAccentColor,
                      ),
                    ),
                  ),
                ],
              ),
              Slider(
                value: _questionCount.toDouble(),
                min: 1,
                max: 20,
                divisions: 19,
                label: '$_questionCount',
                activeColor: context.brandAccentColor,
                onChanged: (val) => setState(() => _questionCount = val.round()),
              ),

              const SizedBox(height: 24),

              // Feedback State
              if (_successMessage != null) ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: context.successBgColor,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: context.successColor),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.check_circle_rounded, color: context.successColor),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          _successMessage!,
                          style: AppTextStyles.bodyMedium.copyWith(color: context.successColor),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
              ],

              // Generate Action Button
              AppButton(
                text: _isGenerating ? 'Generating Questions...' : 'Generate Questions with AI',
                icon: Icons.auto_awesome_rounded,
                isLoading: _isGenerating,
                onPressed: _isGenerating ? null : _handleGenerate,
              ),

              if (_successMessage != null) ...[
                const SizedBox(height: 12),
                AppButton(
                  text: 'View in Question Bank',
                  type: AppButtonType.outline,
                  icon: Icons.quiz_rounded,
                  onPressed: () => context.push('/admin/questions'),
                ),
              ],

              const SizedBox(height: 36),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _handleGenerate() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isGenerating = true;
      _successMessage = null;
    });

    final topic = _topicController.text.trim();
    final session = int.tryParse(_sessionController.text.trim()) ?? 1;

    final success = await ref.read(adminControllerProvider.notifier).generateAiQuestions(
          topic: topic,
          session: session,
          count: _questionCount,
        );

    if (mounted) {
      setState(() {
        _isGenerating = false;
        if (success) {
          _successMessage = 'Successfully generated and added $_questionCount questions for "$topic" Session $session!';
          AppNotificationService.success(
            id: 'mobile-admin-ai-success',
            title: 'Questions generated!',
            message: 'Added $_questionCount questions for "$topic" Session $session.',
          );
        } else {
          AppNotificationService.error(
            id: 'mobile-admin-ai-error',
            title: 'AI generation failed',
            message: 'Failed to generate AI questions. Check backend connectivity.',
          );
        }
      });
    }
  }
}

extension on TextEditingController {
  void disposeDisposeSafe() {
    try {
      dispose();
    } catch (_) {}
  }
}
