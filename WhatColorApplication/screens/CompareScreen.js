import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal,result,ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png'; 
import match from '../assets/match.jpg'; // Path to match icon
import addimage from '../assets/addimage.png';


export default function ColorDetectionPage() {

    // Page after uploading an image from home page
    const navigation = useNavigation();
    const [imageUriTop, setImageUriTop] = useState(null); // State to store the selected image URI
    const [imageUriBottom, setImageUriBottom] = useState(null); // State to store the selected image URI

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
        <ScrollView style={styles.scrollContainer}>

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

            {/* Main Content */}
            <View>

                {/* Buttons Row */}



                

                <View style={styles.uploadContainer}>
                    <View style={styles.imageOneContainer}>
                        {imageUriTop ? (
                            <>
                                <TouchableOpacity // Uploaded image as a button so user can click it 
                                    onPress={(event) => {
                                        getClickCoordinate(event);
                                        processImageColors();
                                    }}
                                >
                                    <Image source={{ uri: imageUriTop }} style={styles.imageOne} />
                                    {/* category Input */}
                                    <TextInput 
                                    style={styles.category}
                                    placeholder="pants"
                                    placeholderTextColor="#0000"
                                    
                                    />
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={styles.resetButtonContainer}
                                    onPress={() => setImageUriTop(null)}    
                                >
                                    <Text style={styles.resetText}>Reset Image One</Text>
                                </TouchableOpacity>
                        </>
                        ) : (
                            <ImageButton detectColors={false} setImageUri={setImageUriTop} />
                        )}
                    </View>


                    <View style={styles.imageTwoContainer}>
                        <View>
                            {imageUriBottom ? (
                                <>
                                    <TouchableOpacity // Uploaded image as a button so user can click it 
                                        onPress={(event) => {
                                            getClickCoordinate(event);
                                            processImageColors();
                                        }}
                                        >
                                        <Image source={{ uri: imageUriBottom }} style={styles.imageTwo} />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={styles.resetButtonContainer}
                                        onPress={() => setImageUriBottom(null)}
                                    >
                                        <Text style={styles.resetText}>Reset Image Two</Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <ImageButton detectColors={false} setImageUri={setImageUriBottom} />
                            )}
                        </View>
                    </View>
                </View>


                <View style={styles.imageThreeContainer}>
                        <View>
                            {imageUriBottom ? (
                                <>
                                    <TouchableOpacity // Uploaded image as a button so user can click it 
                                        onPress={(event) => {
                                            getClickCoordinate(event);
                                            processImageColors();
                                        }}
                                        >
                                        <Image source={{ uri: imageUriBottom }} style={styles.imageThree} />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={styles.resetButtonContainer}
                                        onPress={() => setImageUriBottom(null)}
                                    >
                                        <Text style={styles.resetText}>Reset Image Three</Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <ImageButton detectColors={false} setImageUri={setImageUriBottom} />
                            )}
                        </View>
                    </View>

                    

                

                <View style={styles.footer}>
                <TouchableOpacity onPress={() => navigation.navigate('Compare')}>
                    <Image source={match} style={styles.matchIcon} />
                    <Text style={styles.comparetext}>Compare</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Compare')}>
                    <Image source={addimage} style={styles.addimage} />
                    <Text style={styles.addtext}>Add Image</Text>
                </TouchableOpacity>
            </View>
        
                

                {/* <View style={styles.resetBoxContainer}>
                    <View style={styles.resetButtonBox}>
                        <TouchableOpacity style={styles.resetButton} onPress={() => setImageUriTop(null)}>
                            <Text style={styles.CompareButtonText}>Reset Image One</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.resetButton} onPress={() => setImageUriBottom(null)}>
                            <Text style={styles.CompareButtonText}>Reset Image Two</Text>
                        </TouchableOpacity>
                    </View>
                </View> */}



                {/* Results Box */}

                <View style={styles.resultBox}>
                    <Text style={styles.resultsText}>RESULT</Text>
                </View>
                
                            
            </View>
             
        </View>

        </ScrollView>
    );
};

const styles = StyleSheet.create ({ 
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'space-between',
    },
    logoContainer: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 5,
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
        position: 'absolute',
        left: 15,
    },
    uploadContainer: {
        marginTop: -50,
        marginBottom: 150,
    },
    imageOneContainer: {
        alignItems: 'center', // Center the contents of this container
        marginBottom: 20, // Add spacing between image one and other content
        minHeight: 200, // Reserve space for the image or ImageButton
        justifyContent: 'center', // Center the ImageButton vertically when the image is not present
    },
    category: {
        height: 50,
        width: '90%', 
        borderWidth: 1,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 20,
      },
    imageTwoContainer: {
        alignItems: 'center', // Center the contents of this container
        marginTop: 50, // Add spacing between image two and other content
        minHeight: 10, // Reserve space for the image or ImageButton
        justifyContent: 'center', // Center the ImageButton vertically when the image is not present
    },
    imageThreeContainer: {
        alignItems: 'center', // Center the contents of this container
         // Add spacing between image two and other content
        minHeight: 0, // Reserve space for the image or ImageButton
        justifyContent: 'center', // Center the ImageButton vertically when the image is not present
    },
    resetButtonContainer: {
        marginTop: 10, // Add space between the image and reset button
    },
    resetText: {
        color: '#FF0000', // Customize as needed
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    imageOne: {
        width: 300,
        height: 200,
        resizeMode: 'cover', // Ensure the image fills the space proportionally
    },
    imageTwo: {
        width: 300,
        height: 200,
        resizeMode: 'cover', // Ensure the image fills the space proportionally
    },
    imageThree: {
        width: 300,
        height: 200,
        resizeMode: 'cover',  // Ensure the image fills the space proportionally
    },
    
    resultBox: {
        height: 40,
        backgroundColor: '#f1f1f1',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        position: 'relative',
        top: -10,
        width: 300,
        height: 150,
        alignSelf: 'center', 
        marginTop:80,
    },

    resultsText: {
        fontSize: 16,
        color: '#000',
        textAlign: 'center',
        paddingHorizontal: 10,
        marginTop:-120,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 30,
        paddingVertical: 10,
    },
    matchIcon: {
        width: 44,
        height: 44,
        marginRight:210,
    },
    addimage: {
        width: 44,
        height: 44,
    },
    addtext: {
        fontWeight: 'bold',
        marginHorizontal:-15,
    },
    comparetext: {
        fontWeight: 'bold',
        marginHorizontal:-8,
    },

});
