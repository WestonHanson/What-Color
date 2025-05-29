import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const steps = [
  {
    title: 'Add a Photo Slot',
    description:
      'Tap the “＋ Add Photo” box to insert a new slot. You can add as many as you like.',
  },
  {
    title: 'Upload & Label',
    description:
      'When you tap a placeholder, pick an image and then enter a descriptive label (e.g. “Shirt”).',
  },
  {
    title: 'Mark Colors',
    description:
      'Tap directly on your image to drop a color-marker. You can tap again to reselect the marked color.',
  },
  {
    title: 'Build with AI',
    description:
      'Once you’ve marked every image, press “Build with AI” to get a match suggestion.',
  },
  {
    title: 'Save Your Outfit',
    description:
      'Tap “Save Outfit,” choose or create a folder, and give it a name to keep it forever.',
  },
];

export default function BuildOutfitGuide({ navigation }) {
  const [index, setIndex] = useState(0);
  const { title, description } = steps[index];

  const onNext = () => {
    if (index < steps.length - 1) setIndex(i => i + 1);
    else navigation.navigate('Build Outfit'); // <-- Navigate to CompareScreen
  };
  const onPrev = () => index > 0 && setIndex(i => i - 1);

  const statusBarHeight =
    Platform.OS === 'android' ? StatusBar.currentHeight : 0;
  const { width } = Dimensions.get('window');
  const circleSize = width * 0.2;

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: statusBarHeight }]}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* HEADER */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
          android_ripple={{ color: '#ccc', radius: 24 }}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Pressable>
        <Text style={styles.headerTitle}>How to Build an Outfit</Text>
        <View style={styles.iconBtn} />
      </View>

      {/* BODY */}
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.stepCircle,
            {
              width: circleSize,
              height: circleSize,
              borderRadius: circleSize / 2,
            },
          ]}
        >
          <Text style={[styles.stepNumber, { fontSize: circleSize * 0.4 }]}>
            {index + 1}
          </Text>
        </View>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDesc}>{description}</Text>
      </ScrollView>

      {/* PROGRESS DOTS */}
      <View style={styles.dots}>
        {steps.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === index ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <Pressable
          onPress={onPrev}
          disabled={index === 0}
          style={({ pressed }) => [
            styles.navBtn,
            styles.navBtnLeft,
            index === 0 && styles.navBtnLeftDisabled,
            pressed && index > 0 && styles.navBtnPressed,
          ]}
          android_ripple={{ color: '#005fa3', radius: 24 }}
        >
          <Text
            style={[
              styles.navTextLeft,
              index === 0 && styles.navTextDisabled,
            ]}
          >
            ← Previous
          </Text>
        </Pressable>

        <Pressable
          onPress={onNext}
          style={({ pressed }) => [
            styles.navBtn,
            styles.navBtnRight,
            pressed && styles.navBtnPressed,
          ]}
          android_ripple={{ color: '#005fa3', radius: 24 }}
        >
          <Text style={styles.navTextRight}>
            {index < steps.length - 1 ? 'Next →' : 'Done'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginTop: 16,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 18,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    justifyContent: 'center',
  },

  body: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stepCircle: {
    backgroundColor: '#0072B2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  stepNumber: {
    color: '#fff',
    fontWeight: '700',
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  stepDesc: {
    fontSize: 16,
    textAlign: 'center',
    color: '#555',
    lineHeight: 22,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: '#0072B2' },
  dotInactive: { backgroundColor: '#ccc' },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#eee',
  },
  navBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
  },
  navBtnLeft: {
    marginRight: 8,
    backgroundColor: 'transparent',
    borderColor: '#000',
    borderWidth: 1,
  },
  navBtnLeftDisabled: {
    borderColor: '#ccc',
  },
  navBtnRight: {
    marginLeft: 8,
    backgroundColor: '#0072B2',
  },
  navBtnPressed: {
    opacity: 0.75,
  },

  navTextLeft: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  navTextRight: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  navTextDisabled: {
    color: '#999',
  },
});