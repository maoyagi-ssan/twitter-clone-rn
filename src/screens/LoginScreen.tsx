/**
 * LoginScreen.tsx
 * ログイン画面
 *
 * 機能：
 * - メールアドレス・パスワードでのログイン
 * - バリデーション（空欄チェック）
 * - ログイン成功後にホーム画面へ遷移
 *
 * 本番実装時は authStore の login() を通じて
 * Firebase Auth や JWT 認証と連携する想定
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
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Spacing } from '../utils/theme';
import { useAuthStore } from '../store/authStore';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { login, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  /**
   * ログインボタンを押したときの処理
   * バリデーション → authStore の login() を呼ぶ → 成功でホームへ遷移
   */
  const handleLogin = async () => {
    // 入力チェック
    if (!email.trim() || !password.trim()) {
      Alert.alert('入力エラー', 'メールアドレスとパスワードを入力してください');
      return;
    }

    const success = await login(email.trim(), password);
    if (success) {
      // ログイン成功 → ホーム画面へ（戻るボタンで戻れないようにreplaceを使う）
      navigation.replace('Main');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ロゴ・タイトル */}
        <View style={styles.logoArea}>
          <View style={styles.logoIcon}>
            <FontAwesome name="comments" size={40} color={Colors.white} />
          </View>
          <Text style={styles.title}>TestApp</Text>
          <Text style={styles.subtitle}>アカウントにログイン</Text>
        </View>

        {/* 入力フォーム */}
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
              placeholder="パスワード"
              placeholderTextColor={Colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            {/* パスワード表示/非表示切り替え */}
            <TouchableOpacity onPress={() => setShowPassword(prev => !prev)}>
              <FontAwesome
                name={showPassword ? 'eye-slash' : 'eye'}
                size={16}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* ログインボタン */}
          <TouchableOpacity
            style={[styles.loginButton, (!email || !password) && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading || !email || !password}
          >
            {isLoading ? (
              <ActivityIndicator size={20} color={Colors.white} />
            ) : (
              <Text style={styles.loginButtonText}>ログイン</Text>
            )}
          </TouchableOpacity>

          {/* パスワード忘れ */}
          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>パスワードをお忘れですか？</Text>
          </TouchableOpacity>
        </View>

        {/* 区切り線 */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>または</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* 新規登録リンク */}
        <View style={styles.signupArea}>
          <Text style={styles.signupText}>アカウントをお持ちでないですか？</Text>
          <TouchableOpacity onPress={() => Alert.alert('準備中', '新規登録機能は準備中です')}>
            <Text style={styles.signupLink}>新規登録</Text>
          </TouchableOpacity>
        </View>

        {/* デモ用ヒント */}
        <View style={styles.demoHint}>
          <Text style={styles.demoHintText}>
            デモ用：メールアドレスとパスワードに何か入力するとログインできます
          </Text>
        </View>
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
  title: {
    fontSize: 32, fontWeight: '800', color: Colors.textPrimary, marginTop: Spacing.md,
  },
  subtitle: { fontSize: 16, color: Colors.textSecondary, marginTop: Spacing.sm },
  form: { gap: Spacing.md },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12, paddingHorizontal: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
    height: 52,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: { flex: 1, fontSize: 16, color: Colors.textPrimary },
  loginButton: {
    backgroundColor: Colors.primary, borderRadius: 12,
    height: 52, justifyContent: 'center', alignItems: 'center',
    marginTop: Spacing.sm,
  },
  loginButtonDisabled: { opacity: 0.5 },
  loginButtonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  forgotPassword: { alignItems: 'center', paddingVertical: Spacing.sm },
  forgotPasswordText: { color: Colors.primary, fontSize: 14 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.xl },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.textSecondary, marginHorizontal: Spacing.md, fontSize: 14 },
  signupArea: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  signupText: { color: Colors.textSecondary, fontSize: 14 },
  signupLink: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
  demoHint: {
    marginTop: Spacing.xl,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  demoHintText: { color: Colors.textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});

export default LoginScreen;