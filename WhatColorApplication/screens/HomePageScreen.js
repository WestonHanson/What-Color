import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
// import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png';
import folderIcon from '../assets/foldericon.png'; // Path to folder icon
import match from '../assets/match.jpg'; // Path to match icon
import axios from 'axios';
import Wardrobe from '../assets/Wardrobe.png';

export default function HomePageScreen() {
    const navigation = useNavigation(); // Initialize navigation
    const [selectedImage, setSelectedImage] = useState(null);
    const [globalEmail, setGlobalEmail] = useState('') // User password state
    const [globalPassword, setGlobalPassword] = useState('') // User email state

    // On load the app with fetch the secure email and password
    useEffect(() => {
    const fetchEmailPassword = async () => {
        try {
            const email = await SecureStore.getItemAsync('mySecretKey1');
            const password = await SecureStore.getItemAsync('mySecretKey2');
            setGlobalEmail(email);
            setGlobalPassword(password);
        }catch (error) {
            console.error('Error retrieving secret:', error);
            }
    };
    fetchEmailPassword();
    }, []);

    const handleImageSelected = (uri) => {
        setSelectedImage(uri);
        // Handle the selected image URI as needed
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>

                {/* Logo */}
                <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <View style={styles.logoContainer}>
                <Image source={logo} style={styles.logo} />
                <View style={styles.logoLine}></View>
            </View>
                </TouchableOpacity>
            </View>

            {/* Upload Button */}
            <View style={styles.uploadContainer}>
                <ImageButton detectColors={true} onImageSelected={handleImageSelected} />
                <Text style={styles.uploadtesxt}>Upload Image</Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <TouchableOpacity 
                    onPress={() => navigation.navigate('Wardrobe')}
                    style={styles.footerItem}
                    >
                    <Image source={Wardrobe} style={styles.Wardrobe} />
                    <Text style={styles.uploadtesxt}>Wardrobe</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    onPress={() => navigation.navigate('Build Outfit')}
                    style={styles.footerItem}
                    >
                    <Image source={match} style={styles.matchIcon} />
                    <Text style={styles.uploadtesxt}>Build Outfit</Text>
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
    logoContainer: {
        flex: 1,
        alignItems: 'center',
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
        justifyContent: 'space-between',
        paddingHorizontal: 30,
        paddingVertical: 10,
    },
    footerItem: {
        alignItems: 'center', // Centers the icon and text within each item
        justifyContent: 'center', // Centers the content vertically
        // flex: 1, // Ensures the footer items take up equal space
    },
    Wardrobe: {
        width: 44,
        height: 44,
        // marginRight: 225,
        marginBottom: 5,
    },
    matchIcon: {
        width: 44,
        height: 44,
        marginBottom: 5,
    },
    uploadtesxt: {
        fontWeight: 'bold',
        // flex:'center',
        textAlign: 'center',
    },
});