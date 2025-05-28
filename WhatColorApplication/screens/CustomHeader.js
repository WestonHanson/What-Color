import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawerToggleButton } from '@react-navigation/drawer';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import logo from '../assets/wc-splash-light.png';
import { Ionicons } from '@expo/vector-icons'; 

export default function CustomHeader({
  title = '',
  showLogo = false,
  showMenuIcon = true,
  showBackButton = false, // optional prop to show back button
  showHelp = false, // optional prop to show help button
  helpScreen = 'WelcomeScreen',
}) {
  const navigation = useNavigation();

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        {showBackButton ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.icon}>
            <Ionicons name="arrow-back" size={28} color="#333" />
          </TouchableOpacity>
        ) : showMenuIcon ? (
          <DrawerToggleButton tintColor="#333" style={styles.icon} />
        ) : (
          <View style={styles.icon} />
        )}

        {showLogo ? (
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        ) : (
          <Text style={styles.title}>{title}</Text>
        )}

        {showHelp ? (
          <TouchableOpacity
            style={styles.helpButton}
            onPress={() => navigation.navigate(helpScreen)} // <-- use prop here
          >
            <Text style={styles.helpText}>?</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.icon} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#c2c2c2',
  },
  icon: {
    width: 42,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    height: 60,
    textAlignVertical: 'center',
    textAlign: 'center',
    letterSpacing: 1,
  },
  logo: {
    width: 150,
    height: 60,
  },
  helpButton: {
    width: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpText: {
    fontSize: 28,
    color: '#333',
  },
});