import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function DrawerContent({ navigation }) {
  return (
    <View style={styles.drawerContainer}>
      {/* Menu Items */}
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Home')} // Navigate to Home
      >
        <Text style={styles.menuText}>Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Compare')} // Navigate to Compare
      >
        <Text style={styles.menuText}>Compare</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Folder')} // Navigate to Folder
      >
        <Text style={styles.menuText}>Folder</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Settings')} // Navigate to Settings
      >
        <Text style={styles.menuText}>Settings</Text>
      </TouchableOpacity>

          {/* Color detection */}
          <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Color Detection')} // Navigate to Compare
      >
        <Text style={styles.menuText}>Color Detection</Text>
      </TouchableOpacity>

      {/* Sign Out Button */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })} // Reset to Login screen
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>



    </View>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  menuItem: {
    marginVertical: 10,
  },
  menuText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  signOutButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#000',
    borderRadius: 5,
    alignItems: 'center',
  },
  signOutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
