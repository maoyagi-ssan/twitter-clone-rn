/**
 * LoginScreen.tsx
 * Firebase Authentication を使ったログイン・新規登録画面
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Spacing } from '../utils/theme';
import { useAuthStore } from '../store/authStore';

type Mode = 'login' | 'register';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { login, register, isLoading, error, clearError } = useAuthStore();

  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    clearError();
    const success = mode === 'login'
      ? await login(email.trim(), password)
      : await register(email.trim(), password);

    if (success) {
      navigation.replace('Main');
    }
  };

  const toggleMode = () => {
    setMode(prev => prev === 'login' ? 'register' : 'login');
    clearError();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ロゴ */}
        <View style={styles.logoArea}>
          <View style={styles.logoIcon}>
            <FontAwesome name="comments" size={40} color={Colors.white} />
          </View>
          <Text style={styles.title}>TestApp</Text>
          <Text style={styles.subtitle}>
            {mode === 'login' ? 'アカウントにログイン' : '新規アカウントを作成'}
          </Text>
        </View>

        {/* フォーム */}
        <View style={styles.form}>
          {/* メールアドレス */}
          <View style={styles.inputWrapper}>
            <FontAwesome name="envelope-o" size={16} color={Colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="メールアドレス"
              placeholderTextColor={Colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* パスワード */}
          <View style={styles.inputWrapper}>
            <FontAwesome name="lock" size={18} color={Colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={mode === 'register' ? 'パスワード（6文字以上）' : 'パスワード'}
              placeholderTextColor={Colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(prev => !prev)}>
              <FontAwesome
                name={showPassword ? 'eye-slash' : 'eye'}
                size={16}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* エラーメッセージ */}
          {error && (
            <View style={styles.errorBox}>
              <FontAwesome name="exclamation-circle" size={14} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* ボタン */}
          <TouchableOpacity
            style={[styles.submitButton, (!email || !password) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading || !email || !password}
          >
            {isLoading ? (
              <ActivityIndicator size={20} color={Colors.white} />
            ) : (
              <Text style={styles.submitButtonText}>
                {mode === 'login' ? 'ログイン' : '新規登録'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* モード切り替え */}
        <View style={styles.switchMode}>
          <Text style={styles.switchModeText}>
            {mode === 'login' ? 'アカウントをお持ちでないですか？' : 'すでにアカウントをお持ちですか？'}
          </Text>
          <TouchableOpacity onPress={toggleMode}>
            <Text style={styles.switchModeLink}>
              {mode === 'login' ? '新規登録' : 'ログイン'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* デモアカウントのヒント */}
        {mode === 'login' && (
          <TouchableOpacity
            style={styles.demoHint}
            onPress={() => {
              setEmail('demo@testapp.com');
              setPassword('demo12345');
            }}
          >
            <FontAwesome name="info-circle" size={14} color={Colors.primary} />
            <View>
              <Text style={styles.demoHintTitle}>デモアカウントでログイン</Text>
              <Text style={styles.demoHintText}>📧 demo@testapp.com</Text>
              <Text style={styles.demoHintText}>🔑 demo1234</Text>
              <Text style={styles.demoHintSub}>タップで自動入力</Text>
            </View>
          </TouchableOpacity>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, paddingHorizontal: Spacing.xl, justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: 40 },
  logoIcon: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: { fontSize: 32, fontWeight: '800', color: Colors.textPrimary, marginTop: Spacing.md },
  subtitle: { fontSize: 16, color: Colors.textSecondary, marginTop: Spacing.sm },
  form: { gap: Spacing.md },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12, paddingHorizontal: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, height: 52,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: { flex: 1, fontSize: 16, color: Colors.textPrimary },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#ff000015', borderRadius: 8,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.danger,
  },
  errorText: { color: Colors.danger, fontSize: 14, flex: 1 },
  submitButton: {
    backgroundColor: Colors.primary, borderRadius: 12,
    height: 52, justifyContent: 'center', alignItems: 'center',
    marginTop: Spacing.sm,
  },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  switchMode: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, marginTop: Spacing.xl,
  },
  switchModeText: { color: Colors.textSecondary, fontSize: 14 },
  switchModeLink: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
  demoHint: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
    marginTop: Spacing.xl,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  demoHintTitle: {
    fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 4,
  },
  demoHintText: { fontSize: 13, color: Colors.textPrimary, lineHeight: 20 },
  demoHintSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
});

export default LoginScreen;