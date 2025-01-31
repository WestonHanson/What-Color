import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
// import * as ImagePicker from 'expo-image-picker';
import ImageUploadButton from '../image-upload-button';
import logo from '../assets/wclogo.png';
import folderIcon from '../assets/foldericon.png'; // Path to folder icon
import match from '../assets/match.jpg'; // Path to match icon
import axios from 'axios';

export default function HomePageScreen() {
  const navigation = useNavigation(); // Initialize navigation
  const [selectedImage, setSelectedImage] = useState(null);
  const handleImageSelected = (uri) => {
    setSelectedImage(uri);
    // Handle the selected image URI as needed
  };
  


    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>

                {/* Logo */}
                <View style={styles.logoContainer}>
                    <Image source={logo} style={styles.logo} />
                </View>
            </View>

            {/* Upload Button */}
            <View style={styles.uploadContainer}>
            <ImageUploadButton onImageSelected={handleImageSelected} />
            </View>
            

            {/* Footer */}
            <View style={styles.footer}>
                <TouchableOpacity onPress={() => navigation.navigate('Folder')}>
                    <Image source={folderIcon} style={styles.folderIcon} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Compare')}>
                    <Image source={match} style={styles.matchIcon} />
                </TouchableOpacity>
            </View>
        </View>
    );
    
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    logoContainer: {
        flex: 1,
        alignItems: 'center',
    },
    logo: {
        width: 120,
        height: 80,
        resizeMode: 'contain',
    },
    hamburger: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    uploadContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    uploadButton: {
       //backgroundColor: '#000',
        padding: 10,
        borderRadius:8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadIcon: {
        width: 44,
        height: 44,
    },
    uploadText: {
        marginTop: 10,
        fontSize: 16,
        color: '#555',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 30,
        paddingVertical: 10,
    },
    folderIcon: {
        width: 44,
        height: 44,
        marginRight:225,
    },
    matchIcon: {
        width: 44,
        height: 44,
    },
});