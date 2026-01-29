import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../theme.dart';
import '../../services/auth_service.dart';

class ProfileTab extends StatefulWidget {
  const ProfileTab({super.key});

  @override
  State<ProfileTab> createState() => _ProfileTabState();
}

class _ProfileTabState extends State<ProfileTab> {
  final AuthService _authService = AuthService();
  final ImagePicker _picker = ImagePicker();
  final _certificateNameController = TextEditingController();
  final _skillsController = TextEditingController();
  
  Map<String, dynamic>? _user;
  List<dynamic> _certificates = [];
  bool _isLoading = true;
  bool _isAddingCertificate = false;
  bool _isUploadingAvatar = false;
  bool _isSavingProfile = false;
  String? _selectedImageBase64;
  String? _selectedEducation;

  final List<String> _educationOptions = [
    'Elementary',
    'High School',
    'Senior High School',
    'Vocational',
    'College',
    'Post Graduate',
  ];

  @override
  void initState() {
    super.initState();
    _loadUserData();
  }

  @override
  void dispose() {
    _certificateNameController.dispose();
    _skillsController.dispose();
    super.dispose();
  }

  Future<void> _loadUserData({bool forceRefresh = false}) async {
    final user = forceRefresh 
        ? await _authService.refreshUser() 
        : await _authService.getUser();
        
    if (mounted && user != null) {
      setState(() {
        _user = user;
        _certificates = user['profile']?['certificates'] ?? [];
        _isLoading = false;
      });
    } else {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _pickProfilePicture() async {
    try {
      final XFile? image = await _picker.pickImage(source: ImageSource.gallery, maxWidth: 400, maxHeight: 400, imageQuality: 80);
      if (image != null) {
        setState(() => _isUploadingAvatar = true);
        final bytes = await File(image.path).readAsBytes();
        final result = await _authService.updateProfilePicture(base64Encode(bytes));
        if (mounted) {
          setState(() => _isUploadingAvatar = false);
          if (result['success'] && result['user'] != null) setState(() => _user = result['user']);
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(result['message']), backgroundColor: result['success'] ? AppColors.success : AppColors.error));
        }
      }
    } catch (e) {
      setState(() => _isUploadingAvatar = false);
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e'), backgroundColor: AppColors.error));
    }
  }

  void _showEditProfileSheet() {
    final profile = _user?['profile'] ?? {};
    _selectedEducation = profile['education'];
    final skills = profile['skills'] as List<dynamic>?;
    _skillsController.text = (skills != null && skills.isNotEmpty) ? skills.join(', ') : '';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(12))),
      builder: (context) => StatefulBuilder(
        builder: (context, setSheetState) => Padding(
          padding: EdgeInsets.only(left: 20, right: 20, top: 20, bottom: MediaQuery.of(context).viewInsets.bottom + 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Edit Profile', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                value: _selectedEducation,
                decoration: const InputDecoration(labelText: 'Highest Education', prefixIcon: Icon(Icons.school_outlined, size: 20)),
                items: _educationOptions.map((edu) => DropdownMenuItem(value: edu, child: Text(edu, style: const TextStyle(fontSize: 14)))).toList(),
                onChanged: (value) => setSheetState(() => _selectedEducation = value),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _skillsController,
                style: const TextStyle(fontSize: 14),
                decoration: const InputDecoration(labelText: 'Skills (comma separated)', hintText: 'e.g. Masonry, Carpentry', prefixIcon: Icon(Icons.build_outlined, size: 20)),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity, height: 44,
                child: ElevatedButton(
                  onPressed: _isSavingProfile ? null : () async {
                    setSheetState(() => _isSavingProfile = true);
                    final skills = _skillsController.text.split(',').map((s) => s.trim()).where((s) => s.isNotEmpty).toList();
                    final result = await _authService.updateProfile(education: _selectedEducation, skills: skills);
                    setSheetState(() => _isSavingProfile = false);
                    if (mounted) {
                      if (result['success'] && result['user'] != null) {
                        setState(() => _user = result['user']);
                      }
                      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(result['message']), backgroundColor: result['success'] ? AppColors.success : AppColors.error));
                      if (result['success']) Navigator.pop(context);
                    }
                  },
                  child: _isSavingProfile
                      ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : const Text('Save Changes'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickCertificateImage() async {
    try {
      final XFile? image = await _picker.pickImage(source: ImageSource.gallery, maxWidth: 800, maxHeight: 800, imageQuality: 80);
      if (image != null) {
        final bytes = await File(image.path).readAsBytes();
        setState(() => _selectedImageBase64 = base64Encode(bytes));
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e'), backgroundColor: AppColors.error));
    }
  }

  Future<void> _addCertificate() async {
    if (_certificateNameController.text.isEmpty || _selectedImageBase64 == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please enter name and select image'), backgroundColor: AppColors.error));
      return;
    }
    setState(() => _isAddingCertificate = true);
    final result = await _authService.addCertificate(_certificateNameController.text.trim(), _selectedImageBase64!);
    setState(() => _isAddingCertificate = false);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(result['message']), backgroundColor: result['success'] ? AppColors.success : AppColors.error));
      if (result['success']) {
        _certificateNameController.clear();
        setState(() {
          _selectedImageBase64 = null;
          if (result['user']?['profile']?['certificates'] != null) _certificates = result['user']['profile']['certificates'];
        });
        Navigator.pop(context);
      }
    }
  }

  void _showAddCertificateSheet() {
    _certificateNameController.clear();
    setState(() => _selectedImageBase64 = null);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(12))),
      builder: (context) => StatefulBuilder(
        builder: (context, setSheetState) => Padding(
          padding: EdgeInsets.only(left: 20, right: 20, top: 20, bottom: MediaQuery.of(context).viewInsets.bottom + 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Add Certificate', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
              const SizedBox(height: 16),
              TextFormField(controller: _certificateNameController, style: const TextStyle(fontSize: 14), decoration: const InputDecoration(labelText: 'Certificate Name', prefixIcon: Icon(Icons.badge_outlined, size: 20))),
              const SizedBox(height: 14),
              GestureDetector(
                onTap: () async { await _pickCertificateImage(); setSheetState(() {}); },
                child: Container(
                  width: double.infinity, height: 120,
                  decoration: BoxDecoration(color: AppColors.background, borderRadius: BorderRadius.circular(6), border: Border.all(color: _selectedImageBase64 != null ? AppColors.primary : AppColors.border)),
                  child: _selectedImageBase64 != null
                      ? ClipRRect(borderRadius: BorderRadius.circular(4), child: Image.memory(base64Decode(_selectedImageBase64!), fit: BoxFit.contain))
                      : const Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(Icons.add_photo_alternate_outlined, size: 32, color: AppColors.textMuted), SizedBox(height: 8), Text('Tap to select image', style: TextStyle(fontSize: 13, color: AppColors.textMuted))]),
                ),
              ),
              const SizedBox(height: 20),
              SizedBox(width: double.infinity, height: 44, child: ElevatedButton(onPressed: _isAddingCertificate ? null : _addCertificate, child: _isAddingCertificate ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Add Certificate'))),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) return const Center(child: CircularProgressIndicator(color: AppColors.primary));

    final profile = _user?['profile'] ?? {};
    final email = _user?['email'] ?? 'No email';
    final education = profile['education'] ?? 'Not specified';
    final skills = profile['skills'] as List<dynamic>?;
    final skillsText = (skills != null && skills.isNotEmpty) ? skills.join(', ') : 'No skills added';
    final profilePicture = profile['profilePicture'] as String?;

    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: () => _loadUserData(forceRefresh: true),
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
        // Profile Card
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
          child: Column(
            children: [
              GestureDetector(
                onTap: _isUploadingAvatar ? null : _pickProfilePicture,
                child: Stack(
                  children: [
                    Container(
                      width: 80, height: 80,
                      decoration: BoxDecoration(
                        gradient: profilePicture == null ? const LinearGradient(colors: [AppColors.primary, AppColors.accent]) : null,
                        borderRadius: BorderRadius.circular(40),
                        image: profilePicture != null ? DecorationImage(image: MemoryImage(base64Decode(profilePicture)), fit: BoxFit.cover) : null,
                      ),
                      child: profilePicture == null ? const Center(child: Icon(Icons.person, size: 40, color: Colors.white)) : null,
                    ),
                    if (_isUploadingAvatar)
                      Container(width: 80, height: 80, decoration: BoxDecoration(color: Colors.black45, borderRadius: BorderRadius.circular(40)), child: const Center(child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)))
                    else
                      Positioned(bottom: 0, right: 0, child: Container(padding: const EdgeInsets.all(4), decoration: BoxDecoration(color: AppColors.primary, borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.white, width: 2)), child: const Icon(Icons.camera_alt, size: 14, color: Colors.white))),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Text(email, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
              const SizedBox(height: 4),
              Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3), decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(4)), child: const Text('Worker', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.primary))),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Info Details with Edit Button
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Profile Information', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                  GestureDetector(
                    onTap: _showEditProfileSheet,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(4)),
                      child: const Row(children: [Icon(Icons.edit, size: 14, color: AppColors.primary), SizedBox(width: 4), Text('Edit', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: AppColors.primary))]),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              _buildInfoRow(Icons.school_outlined, 'Education', education),
              const Divider(height: 20),
              _buildInfoRow(Icons.build_outlined, 'Skills', skillsText),
            ],
          ),
        ),
        const SizedBox(height: 20),

        // Certificates Header
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('My Certificates', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
            IconButton(onPressed: _showAddCertificateSheet, icon: const Icon(Icons.add_circle, color: AppColors.primary, size: 28)),
          ],
        ),
        const SizedBox(height: 8),

        // Certificates list
        if (_certificates.isEmpty)
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
            child: Column(children: [Icon(Icons.folder_open_outlined, size: 40, color: AppColors.textMuted), const SizedBox(height: 8), const Text('No certificates yet', style: TextStyle(fontSize: 14, color: AppColors.textSecondary)), const SizedBox(height: 4), const Text('Tap + to add your first certificate', style: TextStyle(fontSize: 12, color: AppColors.textMuted))]),
          )
        else
          ...List.generate(_certificates.length, (index) {
            final cert = _certificates[index];
            return Container(
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (cert['image'] != null)
                    ClipRRect(borderRadius: const BorderRadius.vertical(top: Radius.circular(7)), child: AspectRatio(aspectRatio: 16 / 9, child: Image.memory(base64Decode(cert['image']), fit: BoxFit.cover, errorBuilder: (_, __, ___) => Container(color: AppColors.background, child: const Center(child: Icon(Icons.image_not_supported, color: AppColors.textMuted)))))),
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        Expanded(child: Text(cert['name'] ?? 'Certificate', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary))),
                        _buildCertificateStatusBadge(cert),
                      ],
                    ),
                  ),
                ],
              ),
            );
          }),
      ],
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 18, color: AppColors.textMuted),
        const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(label, style: const TextStyle(fontSize: 11, color: AppColors.textMuted)), const SizedBox(height: 2), Text(value, style: const TextStyle(fontSize: 13, color: AppColors.textPrimary))])),
      ],
    );
  }

  Widget _buildCertificateStatusBadge(Map<String, dynamic> cert) {
    final bool isVerified = cert['verified'] == true;
    final bool isRejected = cert['rejected'] == true;
    
    String statusText;
    Color statusColor;
    
    if (isVerified) {
      statusText = 'Verified';
      statusColor = AppColors.success;
    } else if (isRejected) {
      statusText = 'Rejected';
      statusColor = AppColors.error;
    } else {
      statusText = 'Pending';
      statusColor = AppColors.warning;
    }
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: statusColor.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        statusText,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w600,
          color: statusColor,
        ),
      ),
    );
  }
}
