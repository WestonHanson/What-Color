import React, { useState, useEffect } from 'react';
<<<<<<< Updated upstream
import {
  SafeAreaView, StyleSheet, View, Text
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
=======
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
// import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import ImageButton from '../image-upload-button';

import match from '../assets/match.png'; // Path to match icon
import axios from 'axios';
>>>>>>> Stashed changes

import CustomHeader  from './CustomHeader';
import ImageButton   from '../image-upload-button';
import NavBar     from './NavBar';

<<<<<<< Updated upstream
import HomeIcon      from '../assets/wc-icon.png';
import HomeInactiveIcon from '../assets/wc-inactive-icon.png';
import WardrobeIcon  from '../assets/Wardrobe.png';
import MatchIcon     from '../assets/match.png';

=======
>>>>>>> Stashed changes
export default function HomePageScreen() {
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        await SecureStore.getItemAsync('mySecretKey1');
        await SecureStore.getItemAsync('mySecretKey2');
      } catch (e) {
        console.error('SecureStore error', e);
      }
    })();
  }, []);


  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader showLogo showMenuIcon={true} showHelp={true} />

      <View style={styles.content}>
        <ImageButton
          detectColors
          onImageSelected={(uri) => setSelectedImage(uri)}
        />
        <Text style={styles.uploadText}>Upload Image</Text>
      </View>

      <NavBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1, backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  uploadText: {
    marginTop: 12,
    fontSize: 16,
    color: '#555',
    fontWeight: '600',
  },
});
