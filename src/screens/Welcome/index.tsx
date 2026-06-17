import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FocusableItem } from '../../components/FocusableItem';
import { theme } from '../../theme';
import { RootStackParamList } from '../../navigation';
import { SC_PROJECTS } from '../ScAsset/data';
import { syncScProjects } from '../../services/scProjectSync';
import { saveOfflineScProjects, hasOfflineScProjects } from '../../services/storage';
import { ensureOfflinePack } from '../../services/mapTiles';

type WelcomeNavProp = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

type SyncState = 'idle' | 'syncing-images' | 'syncing-map' | 'done' | 'error';

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeNavProp>();
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [alreadySynced, setAlreadySynced] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  useEffect(() => {
    hasOfflineScProjects().then(setAlreadySynced);
  }, []);

  const handleSync = async () => {
    setSyncState('syncing-images');
    setErrorMsg('');
    setProgress({ done: 0, total: 0 });
    try {
      const cached = await syncScProjects(SC_PROJECTS, (done, total) => {
        setProgress({ done, total });
      });
      await saveOfflineScProjects(cached);

      setSyncState('syncing-map');
      await ensureOfflinePack();

      setSyncState('done');
      setAlreadySynced(true);
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Unknown error');
      setSyncState('error');
    }
  };

  const isSyncing = syncState === 'syncing-images' || syncState === 'syncing-map';

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SC ASSET</Text>
      <Text style={styles.tagline}>Sales Presentation System</Text>

      {isSyncing ? (
        <View style={styles.syncingBox}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.syncingText}>
            {syncState === 'syncing-images'
              ? progress.total === 0
                ? 'กำลังเริ่มต้น...'
                : `กำลังดาวน์โหลดรูปภาพ... ${progress.done}/${progress.total}`
              : 'กำลังดาวน์โหลดแผนที่...'}
          </Text>
        </View>
      ) : (
        <View style={styles.buttonRow}>
          <FocusableItem
            hasTVPreferredFocus={!alreadySynced}
            onPress={handleSync}
            style={styles.button}
          >
            {({ focused }) => (
              <Text style={[styles.buttonText, focused && styles.buttonTextFocused]}>
                {alreadySynced ? 'Sync ใหม่' : 'Sync ข้อมูล'}
              </Text>
            )}
          </FocusableItem>

          {alreadySynced && (
            <FocusableItem
              hasTVPreferredFocus
              onPress={() => navigation.navigate('ScPresentNormal')}
              style={styles.button}
            >
              {({ focused }) => (
                <Text style={[styles.buttonText, focused && styles.buttonTextFocused]}>
                  เข้าใช้งาน
                </Text>
              )}
            </FocusableItem>
          )}
        </View>
      )}

      {syncState === 'done' && (
        <Text style={styles.successText}>พร้อมใช้งาน — ข้อมูลบันทึกไว้ในอุปกรณ์แล้ว</Text>
      )}
      {syncState === 'error' && (
        <Text style={styles.errorText}>เกิดข้อผิดพลาด: {errorMsg}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  logo: {
    color: theme.colors.primary,
    fontSize: 64,
    fontWeight: 'bold',
    letterSpacing: 6,
  },
  tagline: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    marginBottom: theme.spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  button: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.sm,
    minWidth: 220,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
  },
  buttonTextFocused: {
    color: theme.colors.background,
    fontWeight: '700',
  },
  syncingBox: {
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  syncingText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
  },
  successText: {
    color: '#4CAF50',
    fontSize: theme.fontSize.sm,
  },
  errorText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.sm,
  },
});
