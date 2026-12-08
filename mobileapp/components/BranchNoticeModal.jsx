import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Linking,
  ScrollView,
} from 'react-native';
import { colors, radius, spacing } from '../app/theme';

const { width } = Dimensions.get('window');

const MESSAGES = {
  en: {
    lang: 'English',
    title: 'We’ll Be Back Soon! 🎉',
    desc: 'We’re currently preparing our new branch to serve you better. Orders are temporarily paused during this transition. We truly appreciate your patience and understanding, and we look forward to serving you soon!',
  },
  te: {
    lang: 'తెలుగు',
    title: 'మేము త్వరలోనే తిరిగి వస్తాము! 🎉',
    desc: 'మా కొత్త బ్రాంచ్‌ను సిద్ధం చేస్తున్నాము. అందువల్ల ప్రస్తుతం ఆర్డర్‌లను తాత్కాలికంగా తీసుకోవడం లేదు. మీ సహనానికి మరియు అర్థం చేసుకున్నందుకు ధన్యవాదాలు. త్వరలోనే మళ్లీ మీకు సేవలు అందిస్తాము! ',
  },
  hi: {
    lang: 'हिंदी',
    title: 'हम जल्द ही वापस आएंगे! 🎉',
    desc: 'आपको और बेहतर सेवा देने के लिए हम अपनी नई ब्रांच की तैयारी कर रहे हैं। इस बदलाव के दौरान ऑर्डर फिलहाल अस्थायी रूप से रोक दिए गए हैं। आपके धैर्य और समझ के लिए हम आपका दिल से धन्यवाद करते हैं। हम जल्द ही दोबारा आपकी सेवा करने के लिए उत्सुक हैं!',
  },
};

const BranchNoticeModal = ({ visible, onDismiss }) => {
  const [activeLang, setActiveLang] = useState('te');

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/919392239145?text=Hi%2C%20I%20have%20an%20inquiry%20regarding%20orders%20at%20Sri%20Vinayaka%20Collections').catch(() => {});
  };

  const current = MESSAGES[activeLang];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Close button */}
          <TouchableOpacity style={styles.closeBtn} onPress={onDismiss} activeOpacity={0.7}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>

          {/* Emoji Badge */}
          <View style={styles.iconWrap}>
            <Text style={styles.iconEmoji}>🎉</Text>
          </View>

          {/* Language Switcher Tabs */}
          <View style={styles.langRow}>
            {Object.entries(MESSAGES).map(([key, item]) => (
              <TouchableOpacity
                key={key}
                style={[styles.langChip, activeLang === key && styles.langChipActive]}
                onPress={() => setActiveLang(key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.langChipText, activeLang === key && styles.langChipTextActive]}>
                  {item.lang}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {/* Active Language Block */}
            <Text style={styles.title}>{current.title}</Text>
            <Text style={styles.desc}>{current.desc}</Text>

            {/* Other Languages Previews */}
            <View style={styles.otherLangsBox}>
              {Object.entries(MESSAGES)
                .filter(([key]) => key !== activeLang)
                .map(([key, item]) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.otherLangItem}
                    onPress={() => setActiveLang(key)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.otherLangHeader}>
                      <Text style={styles.otherLangTag}>{item.lang}</Text>
                      <Text style={styles.otherLangSwitch}>View in {item.lang} →</Text>
                    </View>
                    <Text style={styles.otherLangDesc} numberOfLines={2}>
                      {item.desc}
                    </Text>
                  </TouchableOpacity>
                ))}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.whatsappBtn} onPress={openWhatsApp} activeOpacity={0.85}>
              <Text style={styles.whatsappBtnText}>💬 WhatsApp Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dismissBtn} onPress={onDismiss} activeOpacity={0.85}>
              <Text style={styles.dismissBtnText}>Understood</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: Math.min(width - 32, 420),
    maxHeight: '86%',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeBtnText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '700',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fef3c7',
    borderWidth: 1.5,
    borderColor: '#fde68a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 6,
  },
  iconEmoji: {
    fontSize: 32,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
  },
  langChipActive: {
    backgroundColor: colors.primary,
  },
  langChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4b5563',
  },
  langChipTextActive: {
    color: colors.accent,
  },
  scrollArea: {
    width: '100%',
    maxHeight: 280,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 24,
  },
  desc: {
    fontSize: 13,
    color: '#4b5563',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
    paddingHorizontal: 6,
    marginBottom: 16,
  },
  otherLangsBox: {
    width: '100%',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  otherLangItem: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  otherLangHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  otherLangTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400e',
    textTransform: 'uppercase',
  },
  otherLangSwitch: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '700',
  },
  otherLangDesc: {
    fontSize: 11,
    color: '#78350f',
    lineHeight: 16,
  },
  btnRow: {
    flexDirection: 'column',
    width: '100%',
    gap: 8,
    marginTop: 16,
  },
  whatsappBtn: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dismissBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissBtnText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});

export default BranchNoticeModal;
