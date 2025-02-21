import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';

import logo from '../assets/wclogo.png';
import axios from 'axios';  

export default function ColorDetectionPage() {

    // Page after uploading an image from home page
    const navigation = useNavigation();
    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }); // Coordinate variable that will be sent to API
    const [colorData, setColorData] = useState(null)

    const API_URL = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/color-detection'; //AWS API URL

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    };

    // Function to process the selected image - sends image to API with coordinates and fetches the result
    const processImageColors = async () => {
        
        const userInformation = {
            url: imageURI,
            coordinates:{
                x: coordinates.x,
                y: coordinates.y,
            },
        };

        console.log(userInformation);

        const response = await axios.post(API_URL, userInformation)
        .then(response => {
            console.log('Response:', response.data);
            if (response.data.statusCode == "200"){
                setColorData(response.data.color);
            } else if (response.data.statusCode == "401"){
                setErrorMessage("User does not exist");
                return;
            } else if (response.data.statusCode == "500"){
                setErrorMessage("Error in database");
                return;
            } else {
                setErrorMessage("Something went wrong");
                return;
            }
        })
        .catch(error => {
            console.error('Error:', error);
        })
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

    return (
        <View style={styles.container}>
    
            {/* Header */}
            <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <View style={styles.logoContainer}>
                <Image source={logo} style={styles.logo} />
                <View style={styles.logoLine}></View>
            </View>
                </TouchableOpacity>
            </View>
    
            <View style={styles.contentContainer}>
                <View style={styles.imageContainer}>
                    <TouchableOpacity
                        onPress={(event) => {
                            getClickCoordinate(event);
                            processImageColors();
                        }}
                    >
                        <Image source={{ uri: imageURI }} style={styles.image} />
                    </TouchableOpacity>
                    
                </View>
    
               
               
    
                {/*Display color data if available */}
                {colorData ? (
                    <View style={styles.colorInfoContainer}>
                        <Text style={styles.colorName}>Name: {colorData.name}</Text>
                        <Text style={styles.hexCode}>HEX: {colorData.hex}</Text>
                    </View>
                ) : (
                    !errorMessage && <Text style={styles.infoText}>Click on the image to detect color</Text>
                )}
            </View>

        
    
        {/* Name Input */}
        <TextInput 
            style={styles.ExColorName}
            placeholder="Name: "
            placeholderTextColor="#000"
        />

        {/* HEX Input */}
        <TextInput 
            style={styles.ExColorHex}
            placeholder="HEX: "
            placeholderTextColor="#000"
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
