import React, { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Icon } from './UI';
import { suppressAppOpen } from '../ads/AdManager';
import { radius, useTheme } from '../theme';
import { useT } from '../i18n';

const RATED_KEY = '@hive_rating_card_done';

/**
 * "Enjoying Hive Files?" card with 5 stars.
 * Tapping a star opens Google Play's in-app review sheet (the rating is posted to the Play Store
 * without leaving the app). The card stays on Home until it is tapped, then never shows again.
 */
function RatingCard({ style }) {
  const t = useTheme();
  const tx = useT();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(RATED_KEY)
      .then((v) => alive && setVisible(!v))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!visible) return null;

  const onRate = async () => {
    setVisible(false);
    AsyncStorage.setItem(RATED_KEY, '1').catch(() => {});
    try {
      if (await StoreReview.isAvailableAsync()) {
        suppressAppOpen(); // the review sheet must not trigger an app-open ad when it closes
        await StoreReview.requestReview();
      }
    } catch {}
  };

  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, style]}>
      <View style={[styles.badge, { backgroundColor: t.selected }]}>
        <Icon name="heart" size={20} color={t.brand} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: t.text }]} numberOfLines={1}>
          {tx('rate_title')}
        </Text>
        <Text style={[styles.sub, { color: t.sub }]} numberOfLines={2}>
          {tx('rate_sub')}
        </Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={onRate} hitSlop={4} style={({ pressed }) => [styles.star, pressed && { transform: [{ scale: 1.2 }] }]}>
              <Icon name="star" size={26} color="#F5B83D" />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  badge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  title: { fontSize: 15, fontWeight: '700' },
  sub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  stars: { flexDirection: 'row', marginTop: 8 },
  star: { marginRight: 6 },
});

export default memo(RatingCard);
