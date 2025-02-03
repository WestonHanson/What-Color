import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import logo from '../assets/wclogo.png'; // Path to your logo
import folderIcon from '../assets/foldericon.png'; // Path to your folder icon

const FolderScreen = () => {
  const navigation = useNavigation();

  const folders = [
    { name: 'Pictures' },
    { name: 'Favorites' },
  ];

  return (
    <View style={styles.container}>
      {/* Logo Section */}
      <View style={styles.logoContainer}>
        <Image source={logo} style={styles.logo} />
        <View style={styles.logoLine}></View>
        
      </View>


      {/* Folder List */}
      <FlatList
        data={folders}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.folderItem}>
            <Image source={folderIcon} style={styles.folderIcon} />
            <Text style={styles.folderText}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Add New Folder Button */}
      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addText}>+ Add New Folder</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
  },
  logoLine: {
    marginTop: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '80%',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  folderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  folderIcon: {
    width: 24,
    height: 24,
    marginRight: 15,
  },
  folderText: {
    fontSize: 18,
  },
  addButton: {
    marginTop: 25,
    padding: 15,
    backgroundColor: '#000',
    borderRadius: 0,
    alignItems: 'center',
    marginBottom:25,
    marginHorizontal:90,
  },
  addText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default FolderScreen;