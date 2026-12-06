import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_styles.dart';
import '../../core/network/network_exceptions.dart';
import '../../providers/core_providers.dart';

class ContactScreen extends ConsumerStatefulWidget {
  const ContactScreen({super.key});

  @override
  ConsumerState<ContactScreen> createState() => _ContactScreenState();
}

class _ContactScreenState extends ConsumerState<ContactScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _subjectController = TextEditingController();
  final _messageController = TextEditingController();
  bool _sending = false;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _subjectController.dispose();
    _messageController.dispose();
    super.dispose();
  }

  String? _validateName(String? value) {
    final name = value?.trim() ?? '';
    if (name.isEmpty || name.length > 100 || RegExp(r'[\x00-\x1f\x7f]').hasMatch(name)) {
      return 'Enter a name of 1 to 100 characters.';
    }
    return null;
  }

  String? _validateEmail(String? value) {
    final email = value?.trim() ?? '';
    final pattern = RegExp(
      r"^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$",
      caseSensitive: false,
    );
    if (email.length > 254 || !pattern.hasMatch(email)) {
      return 'Enter a valid email address.';
    }
    return null;
  }

  String? _validateSubject(String? value) {
    final subject = value?.trim() ?? '';
    if (subject.length > 150 || RegExp(r'[\x00-\x1f\x7f]').hasMatch(subject)) {
      return 'Keep the subject under 150 characters and on one line.';
    }
    return null;
  }

  String? _validateMessage(String? value) {
    final message = value?.trim() ?? '';
    if (message.length < 10 || message.length > 5000) {
      return 'Enter a message between 10 and 5,000 characters.';
    }
    return null;
  }

  Future<void> _submitMessage() async {
    if (_sending || !(_formKey.currentState?.validate() ?? false)) return;

    setState(() => _sending = true);
    try {
      final response = await ref.read(apiClientProvider).post(
        '/contact',
        data: {
          'name': _nameController.text.trim(),
          'email': _emailController.text.trim(),
          'subject': _subjectController.text.trim(),
          'message': _messageController.text.trim(),
          'website': '',
        },
      );
      final data = response.data;
      if (data is! Map || data['success'] != true) {
        final message = data is Map ? data['message']?.toString() : null;
        _showMessage(message?.isNotEmpty == true
            ? message!
            : 'We could not confirm delivery. Please try again or email ${AppConfig.supportEmail}.');
        return;
      }

      _formKey.currentState?.reset();
      _nameController.clear();
      _emailController.clear();
      _subjectController.clear();
      _messageController.clear();
      _showMessage('Your message was accepted for delivery to Hangbug support.');
    } on NetworkException catch (error) {
      _showMessage(error.message);
    } catch (_) {
      _showMessage(
        'We could not send your message. Please try again or email ${AppConfig.supportEmail}.',
      );
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _emailSupport(BuildContext context) async {
    final opened = await launchUrl(
      Uri(
        scheme: 'mailto',
        path: AppConfig.supportEmail,
        queryParameters: {'subject': 'Hangbug support request'},
      ),
      mode: LaunchMode.externalApplication,
    );
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Unable to open email. Please contact support@hangbug.com.'),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Contact Hangbug')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 560),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Support & Inquiries',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'Contact us about quizzes, certificates, account access, privacy requests, or technical issues.',
                  style: AppTextStyles.bodyMedium.copyWith(
                    color: context.textSecondaryColor,
                    height: 1.5,
                  ),
                ),
                const SizedBox(height: 20),
                Card(
                  child: ListTile(
                    leading: Icon(
                      Icons.email_outlined,
                      color: context.brandAccentColor,
                    ),
                    title: const Text('Email Support'),
                    subtitle: Text(AppConfig.supportEmail),
                    trailing: const Icon(Icons.open_in_new),
                    onTap: () => _emailSupport(context),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Send us a message',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 12),
                Form(
                  key: _formKey,
                  child: Column(
                    children: [
                      TextFormField(
                        key: const Key('contact-name'),
                        controller: _nameController,
                        maxLength: 100,
                        validator: _validateName,
                        textCapitalization: TextCapitalization.words,
                        autofillHints: const [AutofillHints.name],
                        decoration: const InputDecoration(labelText: 'Your name'),
                      ),
                      const SizedBox(height: 8),
                      TextFormField(
                        key: const Key('contact-email'),
                        controller: _emailController,
                        maxLength: 254,
                        validator: _validateEmail,
                        keyboardType: TextInputType.emailAddress,
                        autofillHints: const [AutofillHints.email],
                        decoration: const InputDecoration(labelText: 'Email address'),
                      ),
                      const SizedBox(height: 8),
                      TextFormField(
                        key: const Key('contact-subject'),
                        controller: _subjectController,
                        maxLength: 150,
                        validator: _validateSubject,
                        decoration: const InputDecoration(labelText: 'Subject (optional)'),
                      ),
                      const SizedBox(height: 8),
                      TextFormField(
                        key: const Key('contact-message'),
                        controller: _messageController,
                        minLines: 5,
                        maxLines: 8,
                        maxLength: 5000,
                        validator: _validateMessage,
                        textCapitalization: TextCapitalization.sentences,
                        decoration: const InputDecoration(labelText: 'Message'),
                      ),
                      const SizedBox(height: 8),
                      SizedBox(
                        width: double.infinity,
                        child: FilledButton.icon(
                          onPressed: _sending ? null : _submitMessage,
                          icon: _sending
                              ? const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : const Icon(Icons.send),
                          label: Text(_sending ? 'Sending...' : 'Send Message'),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  'You can also contact support directly at ${AppConfig.supportEmail}. Our team typically responds within 24 to 48 business hours.',
                  style: AppTextStyles.bodySmall.copyWith(
                    color: context.textSecondaryColor,
                    height: 1.5,
                  ),
                ),
                const SizedBox(height: 24),
                Text(
                  'Topics Our Team Helps With',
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
                        _SupportTopicRow(
                          title: 'Quiz Accuracy & Feedback',
                          description:
                              'Report typos, unclear explanations, or edge cases by sharing the track and session number.',
                        ),
                        const Divider(height: 20),
                        _SupportTopicRow(
                          title: 'Score-Based Certificates',
                          description:
                              'Help with certificate downloads, passing thresholds (80% default), and verification ID lookups.',
                        ),
                        const Divider(height: 20),
                        _SupportTopicRow(
                          title: 'Account Access & Cross-Platform Sync',
                          description:
                              'Assistance with sign-in, password resets, or syncing progress across web and Android.',
                        ),
                        const Divider(height: 20),
                        _SupportTopicRow(
                          title: 'Privacy & Bug Reports',
                          description:
                              'Data requests, account deletion guidance, or reporting app and website issues.',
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
                          'How do score-based certificates work?',
                          style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600),
                        ),
                        childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
                        children: [
                          Text(
                            'When certificates are enabled, completing a quiz session with a score at or above the configured threshold (80% by default) unlocks a downloadable certificate with a unique verification ID.',
                            style: TextStyle(fontSize: 12.5, height: 1.5),
                          ),
                        ],
                      ),
                      Divider(height: 1),
                      ExpansionTile(
                        title: Text(
                          'Can I retake quizzes or resume saved progress?',
                          style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600),
                        ),
                        childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
                        children: [
                          Text(
                            'Yes. Saved attempts sync automatically across web and Android so you can resume anytime, and you can retake completed sessions to improve your accuracy and leaderboard rank.',
                            style: TextStyle(fontSize: 12.5, height: 1.5),
                          ),
                        ],
                      ),
                      Divider(height: 1),
                      ExpansionTile(
                        title: Text(
                          'How should I report a question error or bug?',
                          style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600),
                        ),
                        childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
                        children: [
                          Text(
                            'Include the technology track, session number, and a brief note about the question or bug so our team can verify and resolve it quickly.',
                            style: TextStyle(fontSize: 12.5, height: 1.5),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  'Helpful Resources & Policies',
                  style: AppTextStyles.displaySmall.copyWith(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ActionChip(
                      avatar: const Icon(Icons.explore_outlined, size: 16),
                      label: const Text('Explore Quizzes'),
                      onPressed: () {
                        final router = GoRouter.maybeOf(context);
                        if (router != null) {
                          router.go('/explore');
                        }
                      },
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.sports_esports_outlined, size: 16),
                      label: const Text('Coding Games'),
                      onPressed: () {
                        final router = GoRouter.maybeOf(context);
                        if (router != null) {
                          router.go('/games');
                        }
                      },
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.privacy_tip_outlined, size: 16),
                      label: const Text('Privacy Policy'),
                      onPressed: () {
                        final router = GoRouter.maybeOf(context);
                        if (router != null) {
                          router.push('/legal/privacy');
                        }
                      },
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.description_outlined, size: 16),
                      label: const Text('Terms of Service'),
                      onPressed: () {
                        final router = GoRouter.maybeOf(context);
                        if (router != null) {
                          router.push('/legal/terms');
                        }
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SupportTopicRow extends StatelessWidget {
  final String title;
  final String description;

  const _SupportTopicRow({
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
