import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal,result,ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png'; 
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import addimage from '../assets/addimage.png';


export default function ColorDetectionPage() {

    // Page after uploading an image from home page

    const navigation = useNavigation();

    const [imageUriTop, setImageUriTop] = useState(null); // State to store the selected image URI
    const [imageUriBottom, setImageUriBottom] = useState(null); // State to store the selected image URI

    // Using hashmap to store images and coordinates Test
    const [imageES6Map, setImageES6Map] = useState(new Map());
    const [mapContainsImage, setMapContainsImage] = useState(false);

    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [message, setMessage] = useState(''); // Error or success message from API
    // const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }) // Coordinate variable that will be sent to API
    const [coordinates, setCoordinates] = useState([]);
    const [comparisonData, setComparisonData] = useState('');

    const API_URL = "https://cfcv6o2sjl.execute-api.us-east-1.amazonaws.com/prod/compare-colors";

    useEffect(() => {
        setCoordinates([]);
        setImageUriTop(null);
        setImageUriBottom(null);
        setImageES6Map(new Map());
        setComparisonData('');
    }, []);

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event, imageURL) => {
        // const { locationX, locationY } = event.nativeEvent;
        // setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        // console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
        const { locationX, locationY } = event.nativeEvent;
        const newCoordinate = { x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) };
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
        setCoordinates(prevCoordinates => [...prevCoordinates, newCoordinate]);
        handleAddCoordinates(imageURL, newCoordinate);
    };

    const getFlattenedCoordinates = () => {
        let flattenedCoordinates = [];
    
        // Flatten the map into an array of coordinates
        imageES6Map.forEach((coordinates) => {
            flattenedCoordinates = [...flattenedCoordinates, ...coordinates];
        });
    
        console.log("Flattened Coordinates:", flattenedCoordinates);
        return flattenedCoordinates;
    };

     // Function to process the selected image - sends image to API with coordinates and fetches the result
     const processImageColors = async () => {
       
        if (!imageUriTop && !imageUriBottom) {
            setMessage('Please select an image first.');
            return;
        }

        if (!coordinates || coordinates.length < 2) {
            setMessage('Select colors to compare.');
            return;
        }

        const coordiatesFromMap = getFlattenedCoordinates();

        // let coordiatesFromMap = [];
        imageES6Map.forEach((coordinates, imageURL) => {
            console.log(`Image URL: ${imageURL}`);
            console.log('Coordinates:', coordinates);
            // coordiatesFromMap = [...coordiatesFromMap, coordinates];
        });

        const userEmail = await SecureStore.getItemAsync('mySecretKey1');

        const formData = new FormData();

        // Convert image URI to a file format that fetch can accept
        const file = {
            uri: imageUriTop,
            name: 'uploaded_image.jpg', // Only define name once
            type: 'image/jpeg', // Ensure the type is correct
        };

        // Append the file, user_email, and coordinates to the form data
        formData.append('image', file);
        formData.append('user_email', userEmail);
        formData.append('coordinates', JSON.stringify(coordinates)); // Coordinates as a JSON string

        try {
            const response = await fetch(API_URL, {
            method: 'POST',
            body: formData, // Directly pass formData as the body
            });

            // Check if the response is successful
            if (response.ok) {
            const data = await response.json();
            console.log('Response:', data);

            const responseData = data[0]; // Assuming the first object contains the relevant color data
            console.log("Comparison: ", responseData.comparison);
            setComparisonData(responseData); // Assuming you want to store comparison data in state
            } else {
            console.error('Error:', response.status); // Log response status for error checking
            }
        } catch (error) {
            console.error('Error detecting colors:', error); // Log any error that occurs during the fetch request
        }
    };

    const handleAddImage = async (imageURL) => {
            setImageES6Map((previousMap) => {
                const newMap = new Map(previousMap);

                const newCoorindates = [];

                newMap.set(imageURL, newCoorindates);

                setImageES6Map(newMap);
            })
    };

    const handleAddCoordinates = (imageURL, newCoordinates) => {
        setImageES6Map((previousMap) => {
            // Copy the previous map to avoid mutation
            const newMap = new Map(previousMap);
    
            // Get the current coordinates for the specific imageURL
            const currentCoordinates = newMap.get(imageURL);
    
            if (currentCoordinates && currentCoordinates.length > 0) {
                // If coordinates already exist and array is not empty
                const updatedCoordinates = currentCoordinates.map((coordinate) => {
                    // If the coordinate is null, update it with the new coordinate
                    return {
                        x: coordinate.x === null ? newCoordinates.x : coordinate.x,
                        y: coordinate.y === null ? newCoordinates.y : coordinate.y,
                    };
                });
    
                // Update the map with the updated coordinates
                newMap.set(imageURL, updatedCoordinates);
            } else {
                // If the array is empty (first time), directly add the new coordinate
                newMap.set(imageURL, [newCoordinates]);
            }
    
            // Set the updated map
            setImageES6Map(newMap);
        });
    };

    const handleGetItem = (imageURL) => {
        console.log(Array.from(imageES6Map.entries()));
        setImageES6Map((previousMap) => {
            // Check if the imageURL exists in the map
            const coordinates = previousMap.get(imageURL);
    
            if (coordinates) {
                // If coordinates exist for this imageURL, log them or do something with them
                console.log("Coordinates for the image: ", coordinates);
            } else {
                // If no coordinates are found for this imageURL, handle the case (e.g., show a message)
                console.log("No coordinates found for this image URL");
            }
        });
    };

    const getAll = () => {
        console.log('Map: ', Array.from(imageES6Map.entries()));
    };

    useEffect(() => {
        console.log('Map: ', Array.from(imageES6Map.entries()));
    }, [imageES6Map]);

    useEffect(() => {
        setCoordinates([]);
    }, [imageUriTop]);

    useEffect(() => {
        setCoordinates([]);
    }, [imageUriBottom]);

    useEffect(() => {
        setMapContainsImage(!mapContainsImage);
    }, [imageES6Map]);

    return (
        <ScrollView style={styles.scrollContainer}>

        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Image source={logo} style={styles.logo} />
                    <View style={styles.logoLine}></View>
                </View>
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
                                        getClickCoordinate(event, imageUriTop);
                                    }}
                                >
                                    {/* <Image source={{ uri: imageUriTop }} style={styles.imageOne} /> */}
                                    <Image
                                        source={{ uri: imageUriTop }}
                                        style={styles.imageOne}
                                        onLoad={() => handleAddImage(imageUriTop)} // Add image to map when image is loaded
                                    />
                                    {/* {imageES6Map && imageES6Map.has(imageUriTop) && (
                                        <View>
                                            {imageES6Map.get(imageUriTop)?.map((coordinate, index) => (
                                                <View
                                                    key={index}
                                                    style={[
                                                        styles.highlightCircle,
                                                        { left: coordinate.x - 15, top: coordinate.y - 15 },
                                                    ]}
                                                />
                                            ))}
                                        </View>
                                    )}; */}
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={styles.resetButtonContainer}
                                    onPress={() => setImageUriTop(null)}    
                                >
                                    <Text style={styles.resetText}>Reset Image One</Text>
                                </TouchableOpacity>
                        </>
                        ) : (   
                            <View style={styles.imageUploadWrap}>
                                {/* <ImageButton detectColors={true} onImageSelected={handleImageSelected} /> */}
                                <ImageButton detectColors={false} setImageUri={setImageUriTop} />
                                <Text style={styles.uploadtesxt}>Upload Image</Text>
                            </View>
                        )}

            

                    </View>


                    <View style={styles.imageTwoContainer}>
                        <View>
                            {imageUriBottom ? (
                                <>
                                    <TouchableOpacity // Uploaded image as a button so user can click it 
                                        onPress={(event) => {
                                            getClickCoordinate(event, imageUriBottom);
                                        }}
                                        >
                                        {/* <Image source={{ uri: imageUriBottom }} style={styles.imageTwo} /> */}
                                        <Image
                                            source={{ uri: imageUriBottom }}
                                            style={styles.imageOne}
                                            onLoad={() => handleAddImage(imageUriBottom)} // Add image to map when image is loaded
                                        />
                                        {/* {imageES6Map && imageES6Map.has(imageUriBottom) && (
                                            <View>
                                                {imageES6Map.get(imageUriBottom)?.map((coordinate, index) => (
                                                    <View
                                                        key={index}
                                                        style={[
                                                            styles.highlightCircle,
                                                            { left: coordinate.x - 15, top: coordinate.y - 15 },
                                                        ]}
                                                    />
                                                ))}
                                            </View>
                                        )}; */}
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={styles.resetButtonContainer}
                                        onPress={() => setImageUriBottom(null)}
                                    >
                                        <Text style={styles.resetText}>Reset Image Two</Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <View style={styles.imageUploadWrap}>
                                    <ImageButton detectColors={false} setImageUri={setImageUriBottom} />
                                <Text style={styles.uploadtesxt}>Upload Image</Text>
                            </View>
                            )}
                        </View>
                    </View>

                    <View style={styles.imageThreeContainer}>
                        <View>
                            {imageUriBottom ? (
                                <>
                                    <TouchableOpacity 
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

                </View>

                {/* Modal for Error Message */}
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={!!message}
                    onRequestClose={() => setMessage('')}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalView}>
                            <TouchableOpacity style={styles.button} onPress={() => setMessage('')}>
                                <Text>{message}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                {/* Compare Button */}
                <TouchableOpacity style={styles.CompareButton} onPress={() => processImageColors()}>
                    <Text style={styles.CompareButtonText}>COMPARE</Text>
                </TouchableOpacity>

                {/* Add Image Button */}
                <TouchableOpacity onPress={() => navigation.navigate('Compare')}>
                    <Image source={addimage} style={styles.addimage} />
                    <Text style={styles.addtext}>Add Image</Text>
                </TouchableOpacity>

                {/* Results Box */}

                <View style={styles.resultBox}>
                    <Text style={styles.resultsText}>RESULT</Text>
                    {comparisonData && (
                        <View style={styles.comparisonContainer}>
                            <Text>Analogous: {comparisonData.Analogous ? 'Yes' : 'No'}</Text>
                            <Text>Black: {comparisonData.Black ? 'Yes' : 'No'}</Text>
                            <Text>Complementary: {comparisonData.Complementary ? 'Yes' : 'No'}</Text>
                            <Text>Monochromatic: {comparisonData.Monochromatic ? 'Yes' : 'No'}</Text>
                            <Text>Triadic: {comparisonData.Triadic ? 'Yes' : 'No'}</Text>
                            <Text>White: {comparisonData.White ? 'Yes' : 'No'}</Text>
                        </View>
                    )}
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
        marginTop: 50,
        marginBottom: 150,
    },
    imageUploadWrap: { // For image upload button
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadText: {
        marginTop: 10,
        fontSize: 16,
        color: '#555',
    },
    imageOneContainer: {
        alignItems: 'center', // Center the contents of this container
        marginBottom: 20, // Add spacing between image one and other content
        minHeight: 200, // Reserve space for the image or ImageButton
        justifyContent: 'center', // Center the ImageButton vertically when the image is not present
    },
    imageTwoContainer: {
        alignItems: 'center', // Center the contents of this container
        marginTop: 10, // Add spacing between image two and other content
        minHeight: 200, // Reserve space for the image or ImageButton
        justifyContent: 'center', // Center the ImageButton vertically when the image is not present
    },
    imageThreeContainer: {
        alignItems: 'center', 

        minHeight: 0, 
        justifyContent: 'center', 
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
        resizeMode: 'cover',  
    },
    highlightCircle: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderRadius: 15, // Makes it circular
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent green
        borderWidth: 2,
        borderColor: 'green',
    },
    greenDot: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderRadius: 10, // Make it a circle
        backgroundColor: 'green',
        zIndex: 10, // Ensure it's above the image
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)', // Semi-transparent dark background
    },
    modalView: {
        width: '80%', // Adjust width
        backgroundColor: 'white',
        borderRadius: 15,
        paddingVertical: 20,
        paddingHorizontal: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2, 
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    button: {
        width: '100%', 
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: '#f1f1f1', // Light gray background for buttons
        marginVertical: 5,
    },
    CompareButton: {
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
    CompareButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resultBox: {
        backgroundColor: '#f1f1f1',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        position: 'relative',
        top: -10,
        width: 300,
        minHeight: 150,
        alignSelf: 'center', 
        marginTop:20,
        padding: 10,
    },
    comparisonContainer: {
        justifyContent: 'center',
        alignItems: 'stretch', // Allow content to expand
        flexWrap: 'wrap', // Ensure text wraps properly
    },
    resultsText: {
        fontSize: 16,
        color: '#000',
        textAlign: 'center',
        marginBottom: 10,
    },
    addimage: {
        width: 44,
        height: 44,
    },
});
