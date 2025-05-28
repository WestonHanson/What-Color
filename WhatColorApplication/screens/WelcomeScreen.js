import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import logo from '../assets/wclogo.png';
import WardrobeIcon from '../assets/wardrobe.png';
import UploadIcon from '../assets/upload-icon.png';
import MatchIcon from '../assets/match.png';
import SaveIcon from '../assets/Savebutton.png';

const features = [
  {
    key: 'detect',
    icon: UploadIcon,
    title: 'Color Detection',
    description:
      'Upload a picture and let our AI detect the main color and color family for you.',
  },
  {
    key: 'build',
    icon: MatchIcon,
    title: 'Build Your Outfits',
    description: 'Compare outfit items and see what matches best.',
  },
  {
    key: 'save',
    icon: SaveIcon,
    title: 'Save',
    description: 'Add your favorite outfits and detections to your wardrobe.',
  },
  {
    key: 'wardrobe',
    icon: WardrobeIcon,
    title: 'Wardrobe',
    description: 'Customize and view everything you’ve saved in one place.',
  },
];

function FeatureItem({ icon, title, description }) {
  return (
    <View style={styles.featureItem}>
      <Image source={icon} style={styles.featureIcon} resizeMode="contain" />
      <View style={styles.featureTextContainer}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );
}

export default function LoginScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.heading}>Quick Start Guide</Text>

        {features.map((item) => (
          <FeatureItem
            key={item.key}
            icon={item.icon}
            title={item.title}
            description={item.description}
          />
        ))}

        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => navigation.navigate('Main')}
        >
          <Text style={styles.getStartedText}>GET STARTED</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 50,
    paddingBottom: 30,
  },
  logo: {
    width: 180,
    height: 180,
    marginBottom: 15,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  featureIcon: {
    width: 40,
    height: 40,
    marginRight: 15,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#333',
  },
  getStartedButton: {
    width: '80%',
    height: 50,
    backgroundColor: '#009E73',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  getStartedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
