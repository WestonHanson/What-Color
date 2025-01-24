import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal,result } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png'; 


export default function ColorDetectionPage() {

    // Page after uploading an image from home page

    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [message, setMessage] = useState(''); // Error or success message from API
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }) // Coordinate variable that will be sent to API

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    };

     // Function to process the selected image - sends image to API with coordinates and fetches the result
     const processImageColors = async () => {
        if (!imageURI) {
            setMessage('Please select an image first.');
            return;
        }

        const formData = new FormData(); // Creates form data to send to AIP
        formData.append('image', {
            uri: imageURI,
            type: 'image/jpeg',  // Adjust the type based on the image format
            name: 'image.jpg',
        });
        formData.append('coordinates', JSON.stringify(coordinates))

        try { // Calls API and sends form data
            const response = await fetch("http://192.168.x.x:8000/api/detect_color/", {
                method: "POST",
                body: formData,
            });

            // Log the response to check its contents
            console.log("Response: ");
            console.log(response.data);

            if (response.status === 200) {
                const { message, image_path } = response.data;
                setMessage(message);  // Show the success message from Flask
            }
        } catch (error) {
            setMessage('Error processing the image.');
            console.error(error);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Image source={logo} style={styles.logo} />
                </View>
            </View>

            {/* Main Content */}
            <View>
                <TouchableOpacity
                    onPress={(event) => {
                        getClickCoordinate(event);
                        processImageColors();
                    }}
                >
                    <Image source={{ uri: imageURI }} style={{ width: 300, height: 200 }} />
                </TouchableOpacity>

                {/* Buttons Row */}

                <View style={styles.uploadContainer}>
                    <ImageButton />
                </View>

                <View style={styles.uploadContainer2}>
                    <ImageButton />
                </View>

                <TouchableOpacity style={styles.CompareButton} onPress={() => navigation.navigate('Compare')}>
                <Text style={styles.CompareButtonText}>COMPARE</Text>
                </TouchableOpacity>

                {/* Results Box */}

                <View style={styles.resultBox}>
                    <Text style={styles.resulttext}>RESULT</Text>
                </View>
                                                
            </View>
        </View>
        
    );
};

const styles = StyleSheet.create ({ 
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
        paddingBottom: 10,
    },
    logoContainer: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 5,
    },
    logo: {
        width: 160,
        height: 80,
        resizeMode: 'contain',
    },
    hamburger: {
        fontSize: 24,
        fontWeight: 'bold',
        position: 'absolute',
        left: 15,
    },
    uploadContainer: {
        position: "absolute",
        top: -200,
        left: 0,
        bottom: 0,
        right: 0,
    },
    uploadContainer2: {
        position: 'relative',
        top: -150,
        left: 5,
        bottom: 0,
        right: 0
    },
    CompareButton: {
        width: '30%',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 5,
        marginBottom: 20,
        marginHorizontal:140,
        top: -90,
    },
    CompareButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
      },
      resultBox: {
        height: 20,
        backgroundColor: '#f1f1f1',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    resultsText: {
        height:50,
        fontSize: 16,
        color: '#000',
        textAlign: 'center',
        paddingHorizontal: 10,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
        paddingVertical: 10,
    },
    iconStyle: {
        color: 'black', 
        fontSize: 40, 
        padding: 0,
        margin: 0,
        textAlign: 'center',
        lineHeight: 44, 
    },
});