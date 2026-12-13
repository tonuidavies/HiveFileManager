import React, { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from './UI';
import { ADS_REQUIRED } from '../ads/AdManager';
import { useAdState } from '../ads/useAds';
import { useAdFreeFlow } from '../ads/useAdFree';
import { radius, useTheme } from '../theme';
import { useT } from '../i18n';

/**
 * Clear "remove ads" offer on Home: watch ADS_REQUIRED short videos -> no ads for 20 minutes.
 * While ad-free is active it turns into a small "Ad-free: N min left" pill.
 */
function AdFreeCard({ style }) {
  const t = useTheme();
  const tx = useT();
  const { ready, adFree, adFreeUntil } = useAdState();
  const askAdFree = useAdFreeFlow();
  const [, tick] = useState(0);

  useEffect(() => {
    if (!adFree) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 30 * 1000);
    return () => clearInterval(id);
  }, [adFree]);

  if (adFree) {
    const min = Math.max(1, Math.ceil((adFreeUntil - Date.now()) / 60000));
    return (
      <View style={[styles.pill, { backgroundColor: t.success + '22' }, style]}>
        <Icon name="shield-check" size={18} color={t.success} />
        <Text style={[styles.pillText, { color: t.success }]}>{tx('adfree_left', { min })}</Text>
      </View>
    );
  }
  if (!ready) return null;

  return (
    <Pressable onPress={askAdFree} style={({ pressed }) => [style, pressed && { opacity: 0.9 }]}>
      <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.icon}>
          <Icon name="gift-outline" size={24} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>
            {tx('adfree_card_title')}
          </Text>
          <Text style={styles.sub} numberOfLines={2}>
            {tx('adfree_card_sub', { count: ADS_REQUIRED })}
          </Text>
        </View>
        <View style={styles.btn}>
          <Icon name="play" size={16} color={t.brand} />
          <Text style={[styles.btnText, { color: t.brand }]} numberOfLines={1}>
            {tx('adfree_card_btn')}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: 14 },
  icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  title: { color: '#fff', fontSize: 15, fontWeight: '800' },
  sub: { color: 'rgba(255,255,255,0.88)', fontSize: 12, marginTop: 2, lineHeight: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 12, height: 36, marginLeft: 10 },
  btnText: { fontWeight: '800', fontSize: 13, marginLeft: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: 18, paddingHorizontal: 12, height: 34 },
  pillText: { fontWeight: '700', fontSize: 13, marginLeft: 6 },
});

export default memo(AdFreeCard);
