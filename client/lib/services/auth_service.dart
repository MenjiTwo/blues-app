import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../config/api_config.dart';

class AuthService {
  static const String baseUrl = ApiConfig.baseUrl;
  
  final FlutterSecureStorage _storage = const FlutterSecureStorage();
  static const String _tokenKey = 'jwt_token';
  static const String _userKey = 'user_data';

  // Register a new user (always as worker)
  Future<Map<String, dynamic>> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    required String education,
    required List<String> skills,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'email': email,
          'password': password,
          'role': 'worker',
          'profile': {
            'firstName': firstName,
            'lastName': lastName,
            'education': education,
            'skills': skills,
          },
        }),
      );

      final data = jsonDecode(response.body);

      if (response.statusCode == 201 && data['success'] == true) {
        await _storage.write(key: _tokenKey, value: data['token']);
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return {'success': true, 'message': data['message'], 'user': data['user']};
      } else {
        return {'success': false, 'message': data['message'] ?? 'Registration failed'};
      }
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }

  // Login user
  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 && data['success'] == true) {
        await _storage.write(key: _tokenKey, value: data['token']);
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return {'success': true, 'message': data['message'], 'user': data['user']};
      } else {
        return {'success': false, 'message': data['message'] ?? 'Login failed'};
      }
    } catch (e) {
      return {'success': false, 'message': 'Connection error: $e'};
    }
  }

  // Get all jobs
  Future<List<dynamic>> getJobs() async {
    try {
        final token = await getToken();
        final response = await http.get(
            Uri.parse('$baseUrl/jobs'),
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer $token',
            },
        );
        if (response.statusCode == 200) {
            return jsonDecode(response.body);
        }
        return [];
    } catch (e) {
        print(e);
        return [];
    }
  }

  // Apply for a job
  Future<Map<String, dynamic>> applyForJob(String jobId) async {
      try {
          final token = await getToken();
          
          final response = await http.post(
              Uri.parse('$baseUrl/applications'),
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': 'Bearer $token',
              },
              body: jsonEncode({'jobId': jobId}),
          );
          
          if (response.statusCode == 201) {
              return {'success': true, 'message': 'Application sent successfully'};
          } else {
              final data = jsonDecode(response.body);
              return {'success': false, 'message': data['message'] ?? 'Failed to apply'};
          }
      } catch (e) {
          return {'success': false, 'message': 'Error: $e'};
      }
  }

  // Get my applications
  Future<List<dynamic>> getAppliedJobs() async {
    try {
      final token = await getToken();
      final response = await http.get(
        Uri.parse('$baseUrl/applications/my'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );
      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
      return [];
    } catch (e) {
      print(e);
      return [];
    }
  }

  // Add certificate
  Future<Map<String, dynamic>> addCertificate(String name, String imageBase64) async {
    try {
      final token = await getToken();
      final response = await http.post(
        Uri.parse('$baseUrl/auth/certificate'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({'name': name, 'image': imageBase64}),
      );

      final data = jsonDecode(response.body);
      if (response.statusCode == 200 || response.statusCode == 201) {
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return {'success': true, 'message': 'Certificate added', 'user': data['user']};
      }
      return {'success': false, 'message': data['message'] ?? 'Failed to add certificate'};
    } catch (e) {
      return {'success': false, 'message': 'Error: $e'};
    }
  }

  // Update profile picture
  Future<Map<String, dynamic>> updateProfilePicture(String imageBase64) async {
    try {
      final token = await getToken();
      final response = await http.post(
        Uri.parse('$baseUrl/auth/profile-picture'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({'image': imageBase64}),
      );

      final data = jsonDecode(response.body);
      if (response.statusCode == 200) {
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return {'success': true, 'message': 'Profile picture updated', 'user': data['user']};
      }
      return {'success': false, 'message': data['message'] ?? 'Failed to update'};
    } catch (e) {
      return {'success': false, 'message': 'Error: $e'};
    }
  }

  // Update profile (education, skills)
  Future<Map<String, dynamic>> updateProfile({String? education, List<String>? skills}) async {
    try {
      final token = await getToken();
      final response = await http.put(
        Uri.parse('$baseUrl/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({'education': education, 'skills': skills}),
      );

      final data = jsonDecode(response.body);
      if (response.statusCode == 200) {
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return {'success': true, 'message': 'Profile updated', 'user': data['user']};
      }
      return {'success': false, 'message': data['message'] ?? 'Failed to update'};
    } catch (e) {
      return {'success': false, 'message': 'Error: $e'};
    }
  }

  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }

  Future<Map<String, dynamic>?> getUser() async {
    final userData = await _storage.read(key: _userKey);
    if (userData != null) {
      return jsonDecode(userData);
    }
    return null;
  }

  Future<Map<String, dynamic>?> refreshUser() async {
    try {
      final token = await getToken();
      if (token == null) return null;
      
      final response = await http.get(
        Uri.parse('$baseUrl/auth/me'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );
      
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        // Update cached data
        await _storage.write(key: _userKey, value: jsonEncode(data['user']));
        return data['user'];
      }
    } catch (e) {
      print('Error refreshing user: $e');
    }
    return null;
  }

  Future<void> logout() async {
    await _storage.delete(key: _tokenKey);
    await _storage.delete(key: _userKey);
  }
}
