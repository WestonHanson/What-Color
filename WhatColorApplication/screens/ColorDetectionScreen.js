import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';

import logo from '../assets/wclogo.png';
import axios from 'axios';  

export default function ColorDetectionPage() {

    // Page after uploading an image from home page

    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }); // Coordinate variable that will be sent to API
    const [colorData, setColorData] = useState(null)

    const API_URL = 'https://cfcv6o2sjl.execute-api.us-east-1.amazonaws.com/prod/detect-colors'; //AWS API URL

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
        processImageColors();
    };

    // Function to process the selected image - sends image to API with coordinates and fetches the result
    const processImageColors = async () => {

        if (!imageURI) {
            setErrorMessage("Image URI is missing");
            return;
        }
    
        try {
            // Fetch the image as a blob
            const response = await fetch(imageURI);
            const blob = await response.blob();
    
            // Convert the blob to a base64 string
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = async () => {
                const base64data = reader.result.split(',')[1]; // Get the base64 string without the prefix
    
                const userInformation = {
                    s3_key: "shirts.jpg", // Replace with the actual S3 key if available
                    user_email: "kimanip@spu.edu", // Replace with the actual user email if available
                    coordinates: [
                        {
                            x: coordinates.x,
                            y: coordinates.y,
                        }
                    ],
                    image: base64data // Send the base64 string as the image
                };
        
                let config = {
                    method: 'post',
                    maxBodyLength: Infinity,
                    url: API_URL,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    data: JSON.stringify(userInformation)
                };
        
                try {
                    const response = await axios.request(config);
                    console.log('Response:', response.data);
                    const responseData = response.data[0]; // Assuming you want to use the first color data object
                    setColorData(responseData);
                    console.log(colorData)
                } catch (error) {
                    console.error('Error:', error.message);
                    setErrorMessage("Failed to fetch color data");
                }
            };
        } catch (error) {
            console.error('Error:', error.message);
            setErrorMessage("Failed to fetch image data");
        }
    };

    // Test Function for uploading to API
    // const uploadFuncttion = async () => {
    //     const uploadinfo = {
    //         url: imageURI,
    //     };

    //     console.log(uploadinfo);

    //     newAPIURL= "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/upload";

    //     const response = await axios.post(newAPIURL, uploadinfo)
    //     .then(response => {
    //         console.log('Response:', response.data);
    //         if (response.data.statusCode == "200"){
    //         } else if (response.data.statusCode == "401"){
    //             setErrorMessage("User does not exist");
    //             return;
    //         } else if (response.data.statusCode == "500"){
    //             setErrorMessage("Error in database");
    //             return;
    //         } else {
    //             setErrorMessage("Something went wrong");
    //             return;
    //         }
    //     })
    //     .catch(error => {
    //         console.error('Error:', error);
    //     })
    // }

    // Test Function for getting userinfo from API
    // const getuserInfoFuncttion = async () => {
    //     const userInfo = {
    //         email: 'test',
    //     };

    //     console.log(userInfo);

    //     infroAPI= "https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/user-account-info";

    //     const response = await axios.post(infroAPI, userInfo)
    //     .then(response => {
    //         console.log('Response:', response.data);
    //         if (response.data.statusCode == "200"){
    //         } else if (response.data.statusCode == "404"){
    //             setErrorMessage("User does not exist");
    //             return;
    //         } else if (response.data.statusCode == "500"){
    //             setErrorMessage("Error in database");
    //             return;
    //         } else {
    //             setErrorMessage("Something went wrong");
    //             return;
    //         }
    //     })
    //     .catch(error => {
    //         console.error('Error:', error);
    //     })
    // }

    const resetColorData = () => {
        setColorData(null);
    }

    useEffect(() => {
        if (colorData) {
            console.log('Updated colorData:', colorData);
        }
    }, [colorData]);

    return (
        <View style={styles.container}>
    
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Image source={logo} style={styles.logo} />
                    <View style={styles.logoLine}></View>
                </View>
            </View>
    
            <View style={styles.contentContainer}>
                <View style={styles.imageContainer}>
                    <TouchableOpacity
                        onPress={(event) => {
                            getClickCoordinate(event);
                            // processImageColors();
                        }}
                    >
                        <Image source={{ uri: imageURI }} style={styles.image} />
                    </TouchableOpacity>
                    
                </View>
    
               
               
    
                {/*Display color data if available */}
                {colorData ? (
                    <TouchableOpacity
                        onPress={() => {
                            resetColorData();
                        }}
                    >
                        <Text>Reset color or click screen again</Text>
                    </TouchableOpacity>
                ) : (
                    <Text style={styles.infoText}>Click on the image to detect color</Text>
                )}
            </View>
       
            {/* For Demo purposes only(Can delete Later.) */}
            {/* Name Input */}
            <TextInput 
                style={styles.ExColorName}
                placeholder="Name: Sky Blue"
                placeholderTextColor="#000"
                value={colorData ? `Name: ${colorData.color_name}` : 'Name: click above'}
            />

            <TextInput 
                style={styles.ExColorHex}
                placeholder="Hex: #1DDEFF"
                placeholderTextColor="#000"
                value={colorData ? `Hex: ${colorData.hex}` : 'Hex: click above'}
            />

            <TouchableOpacity style={styles.SaveButton} onPress={() => console.log("Save button pressed")}>
                <Text style={styles.SaveButtonText}>Save</Text>
            </TouchableOpacity>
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
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: 300,
        height: 200,
    },
    colorInfoContainer: { 
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 50,
    },
    colorName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    hexCode: {
        fontSize: 16,
        color: '#333',
    },
    SaveButton: {
        width: '30%',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 5,
        marginBottom: -70,
        marginHorizontal:140,
        top: -90,
    },
    ExColorName: {
        height: 50,
        width: '50%', 
        borderWidth: 1,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 20,
        marginHorizontal:20,
        fontWeight: 'bold',
        },
        ExColorHex: {
        height: 50,
        width: '50%', 
        borderWidth: 1,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 120,
        marginHorizontal:20,
        fontWeight: 'bold',
        },
    SaveButtonText: {
        color: '#fff',
        fontSize: 26,
        fontWeight: 'bold',
    },
});
