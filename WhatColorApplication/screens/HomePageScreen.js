import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png';
import folderIcon from '../assets/foldericon.png'; // Path to your folder icon
import match from '../assets/match.jpg'; // Path to your match icon

export default function HomepageScreen() {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                {/* Hamburger Menu */}
               

                {/* Logo */}
                <View style={styles.logoContainer}>
                    <Image source={logo} style={styles.logo} />
                </View>
            </View>

            {/* Upload Button */}
            <View style={styles.uploadContainer}>
                <ImageButton />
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

