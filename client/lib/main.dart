import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
import 'theme.dart';

void main() {
  runApp(const ModsimApp());
}

class ModsimApp extends StatelessWidget {
  const ModsimApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MODSIM',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: const LoginScreen(),
    );
  }
}
