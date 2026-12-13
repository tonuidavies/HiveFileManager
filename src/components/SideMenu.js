import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from './UI';
import { radius, useTheme } from '../theme';
import { useT } from '../i18n';

const WIDTH = 300;

/**
 * Slide-in side list (from the left).
 * sections: [{ title, items: [{ label, icon, color, onPress }] }]
 */
export default function SideMenu({ visible, onClose, title, sections }) {
  const t = useTheme();
  const tx = useT();
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(anim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    } else if (mounted) {
      Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  if (!mounted) return null;

  const go = (fn) => () => {
    onClose();
    setTimeout(fn, 200);
  };

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay, opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={[
          styles.panel,
          { backgroundColor: t.bg, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-WIDTH, 0] }) }] },
        ]}
      >
        <LinearGradient colors={t.gradient} style={[styles.head, { paddingTop: insets.top + 18 }]}>
          <View style={styles.logo}>
            <Icon name="hexagon-multiple" size={26} color="#fff" />
          </View>
          <Text style={styles.headTitle} numberOfLines={1}>
            {title}
          </Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityLabel={tx('cancel')}>
            <Icon name="close" size={22} color="#fff" />
          </Pressable>
        </LinearGradient>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
          {sections.map((s) =>
            s.items.length ? (
              <View key={s.title} style={styles.section}>
                <Text style={[styles.sectionTitle, { color: t.sub }]}>{s.title}</Text>
                <View style={[styles.group, { backgroundColor: t.card, borderColor: t.border }]}>
                  {s.items.map((it, i) => (
                    <Pressable
                      key={it.label}
                      onPress={go(it.onPress)}
                      style={({ pressed }) => [
                        styles.row,
                        i > 0 && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth },
                        pressed && { backgroundColor: t.selected },
                      ]}
                    >
                      <View style={[styles.rowIcon, { backgroundColor: (it.color || t.brand) + '1F' }]}>
                        <Icon name={it.icon} size={19} color={it.color || t.brand} />
                      </View>
                      <Text style={[styles.rowText, { color: t.text }]} numberOfLines={1}>
                        {it.label}
                      </Text>
                      <Icon name="chevron-right" size={18} color={t.faint} />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, width: WIDTH, borderTopRightRadius: radius.lg, borderBottomRightRadius: radius.lg, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 18 },
  logo: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headTitle: { flex: 1, color: '#fff', fontSize: 18, fontWeight: '800' },
  section: { marginTop: 16, paddingHorizontal: 12 },
  sectionTitle: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginLeft: 6, marginBottom: 6 },
  group: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 52 },
  rowIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowText: { flex: 1, fontSize: 14, fontWeight: '600' },
});
