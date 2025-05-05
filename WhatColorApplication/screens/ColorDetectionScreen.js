import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal,ScrollView} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as SecureStore from 'expo-secure-store'; // For secure password and email

import logo from '../assets/wclogo.png';
import axios from 'axios';  

export default function ColorDetectionPage() {

    // Page after uploading an image from home page
    const navigation = useNavigation();
    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
    const [imageSavedMessage, setImageSavedMessage] = useState(''); // Initialize error message for saving an image variable
    const [saveImageModal, setSaveImageModal] = useState(false); // Initialize variable for showing the error message from saving an image
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }); // Coordinate variable that will be sent to API
    const [colorData, setColorData] = useState(null)
    const [imageDimensions, setImageDimensions] = useState({ width: 300, height: 300 })
    const [originalImageDimensions, setOriginalImageDimensions] = useState({ width: 0, height: 0 }); // Dimensions of the ORIGINAL image file
    const [saveButtonDisabled, setSaveButtonDisabled] = useState(false); // Track state for clicking on image
    const [isColorSelected, setIsColorSelected] = useState(false);
    const [folderModalVisible, setFolderModalVisible] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');

    const [folders, setFolders] = useState([]);

    const Detect_color_API = 'https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/detect'; //AWS API URL for detecting colors

    const Save_image_API= "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/upload"; //AWS API URL for saving an image

    const Get_All_Folders_API_URL = "https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/get-folders";

    useEffect(() => {
        setColorData(null);
        setCoordinates({ x: 0, y: 0 });
        setSaveButtonDisabled(false);
    }, []);

    // Function that gets the coordinates from where user clicks on uploaded image
    // const getClickCoordinate = (event) => {
    //     const { locationX, locationY } = event.nativeEvent;
    //     const newCoordinates = { x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) };
    //     setCoordinates(newCoordinates);
    
    //     console.log(`Clicked at: (${newCoordinates.x}, ${newCoordinates.y})`);
    
    //     // Ensure the API is called only AFTER state updates
    //     setTimeout(() => {
    //         processImageColors();
    //     }, 100);
    // };
    const getClickCoordinate = (event) => {
        setIsColorSelected(true); // Show loading indicator

        const { locationX, locationY } = event.nativeEvent;

        // Store the raw click coordinates for visual feedback (the circle)
        const visualCoordinates = {
            x: parseFloat(locationX.toFixed(0)),
            y: parseFloat(locationY.toFixed(0)),
        };
        setCoordinates(visualCoordinates);

        // --- Coordinate Calculation for API ---
        const displayedWidth = imageDimensions.width;
        const displayedHeight = imageDimensions.height;
        const originalWidth = originalImageDimensions.width;
        const originalHeight = originalImageDimensions.height;

        // Check for valid dimensions to prevent errors
        if (!originalWidth || !originalHeight || !displayedWidth || !displayedHeight) {
            console.error("Cannot calculate coordinates: Image dimensions not loaded or invalid.");
            setErrorMessage("Error processing click: Image dimensions not available.");
            setIsColorSelected(false); // Hide loading indicator
            return; // Stop processing
        }

        // Calculate the scale factor used by 'resizeMode: contain'
        // The image is scaled uniformly until one dimension fits the container.
        const scaleX = displayedWidth / originalWidth;
        const scaleY = displayedHeight / originalHeight;
        const scale = Math.min(scaleX, scaleY); // This is the actual scale applied to the image content

        // Calculate the size of the image *as rendered* within the Image component's view bounds
        const renderedWidth = originalWidth * scale;
        const renderedHeight = originalHeight * scale;

        // Calculate the offset of the rendered image within the view bounds.
        // This happens because 'contain' centers the image, leaving empty space (padding)
        // if the aspect ratios of the view and the image don't match.
        const offsetX = (displayedWidth - renderedWidth) / 2;
        const offsetY = (displayedHeight - renderedHeight) / 2;

        // Calculate the click coordinates relative to the top-left of the *rendered* image content,
        // accounting for the padding/offset.
        const clickXOnRendered = locationX - offsetX;
        const clickYOnRendered = locationY - offsetY;

        // Check if the click was outside the actual rendered image area (in the padding)
        if (clickXOnRendered < 0 || clickXOnRendered > renderedWidth || clickYOnRendered < 0 || clickYOnRendered > renderedHeight) {
            console.warn("Click was outside the rendered image bounds (in padding).");
            setErrorMessage("Please click directly on the image.");
            setIsColorSelected(false); // Hide loading indicator
            // Optionally reset color data if a click in padding should clear previous results
            // setColorData(null);
            return; // Don't proceed if click is in padding
        }

        // Scale the click coordinates from the rendered image space back up to the original image space.
        // The inverse of the 'scale' factor is used.
        const finalX = clickXOnRendered / scale;
        const finalY = clickYOnRendered / scale;

        // Clamp coordinates to ensure they are within the bounds of the original image (0 to width-1, 0 to height-1)
        // This handles potential floating point inaccuracies or edge cases.
        const clampedX = Math.max(0, Math.min(originalWidth - 1, finalX));
        const clampedY = Math.max(0, Math.min(originalHeight - 1, finalY));

        // These are the coordinates to send to the API
        const apiCoordinates = {
            x: parseFloat(clampedX.toFixed(0)), // API likely expects integers
            y: parseFloat(clampedY.toFixed(0)),
        };

        console.log(`Original Dims: ${originalWidth}x${originalHeight}`);
        console.log(`Displayed Dims: ${displayedWidth}x${displayedHeight}`);
        console.log(`Rendered Dims: ${renderedWidth.toFixed(2)}x${renderedHeight.toFixed(2)}`);
        console.log(`Scale: ${scale.toFixed(4)}`);
        console.log(`Offsets: ${offsetX.toFixed(2)}, ${offsetY.toFixed(2)}`);
        console.log(`Clicked View Coords (visual): ${visualCoordinates.x}, ${visualCoordinates.y}`);
        console.log(`Calculated API Coords: ${apiCoordinates.x}, ${apiCoordinates.y}`);

        // Pass the correctly scaled coordinates to the API function
        processImageColors(apiCoordinates);
    };
    

    // Function to process the selected image - sends image to API with coordinates and fetches the result
    const processImageColors = async (paramCoordinates) => {
        if (!imageURI) {
            setErrorMessage("Image URI is missing");
            setIsColorSelected(false);
            return;
        }
        console.log('Image: ', imageURI);
        const formData = new FormData();
        const userEmail = await SecureStore.getItemAsync('mySecretKey1');
        // Convert image URI to a file format that fetch can accept
        const file = {
            uri: imageURI,
            name: 'image.jpg',
            type: 'image/jpeg',
        };
        formData.append('image-1', file);
        formData.append('user_email', userEmail);
        formData.append('coordinates', JSON.stringify({
            "image-1": [
                { x: paramCoordinates.x, y: paramCoordinates.y },  // You can add more coordinates if needed
            ],
        }));
        try {
            console.log('body: ', formData);
            const response = await fetch(Detect_color_API, {
                method: 'POST',
                headers: {
                'Content-Type': 'multipart/form-data',
                },
                body: formData,
            });
            const data = await response.json();
            console.log('Data: ', data);
            const imageResults = data.results.images[0].detections[0];
            console.log('Image results:', imageResults);
            const colorName = imageResults.color_name;
            console.log('color_name:', colorName);
            const colorFamily = imageResults.roygbiv;
            console.log('Color family:', colorFamily);
            const retrievedColor = [
                {
                    color_name: colorName,
                    color_family: colorFamily,
                }
            ];
            setColorData(retrievedColor[0]);
            console.log('ColorData:', colorData);
            setIsColorSelected(false);
        } catch (error) {
            console.error('Error detecting colors:', error);
            setIsColorSelected(false);
        }
    };

    const convertImageToBase64 = async (uri) => {
        try {
            const base64Data = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
            });
            return base64Data;
        } catch (error) {
            console.error('Error converting image to base64:', error);
        }
    };

    const saveImage = async (folderSelected) => {

        setSaveButtonDisabled(true);

        if(coordinates.x == "0" && coordinates.y == "0") {
            setImageSavedMessage('Image did not save. Did you click on the image?');
            setSaveImageModal(true);
            setSaveButtonDisabled(false)
            return;
        };

        try {
            // Get the base64 data
            const base64Data = await convertImageToBase64(imageURI);
            // console.log('image: ', base64Data);
            // Generate a unique filename
            const timestamp = new Date().getTime();
            // const filename = `photo_${timestamp}.jpg`;
            const filename = `${colorData.color_name}:${colorData.color_family}:${timestamp}.jpg`;
            console.log("file name:", filename);
            // User email (you might want to get this from your auth system)
            const userEmail = await SecureStore.getItemAsync('mySecretKey1');
            // Prepare the payload
            console.log("Folder:", folderSelected);
            const payload = {
              email: userEmail,
              filename: filename,
              body: base64Data,
              folder: folderSelected,
              isBase64Encoded: true
            };
            // Make the API request
            const response = await fetch(Save_image_API, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload)
            });
            const responseData = await response.json();
            if (response.ok) {
              console.log(`Upload successful! File saved as ${responseData.filename}`);
              setImageSavedMessage('Image saved correctly!');
              setSaveImageModal(true);
              setSaveButtonDisabled(false);
            } else {
                console.log(`Upload failed: ${responseData.message || responseData.error}`);
                setImageSavedMessage('Image did not save. Please try again or use a differnt image!');
                setSaveImageModal(true);
                setSaveButtonDisabled(false);
            }
          } catch (error) {
            setImageSavedMessage('Image did not save. Did you click on the image?');
            setSaveButtonDisabled(false);
            console.error('Upload error:', error);
            console.log(`Error: ${error.message}`);
          }
    };

    // Function to get folders from the backend
    const loadFolders = async () => { 
        try {
            let data = null;
            let folders = null;
            try {
                const userEmail = await SecureStore.getItemAsync('mySecretKey1');

                console.log('Useremail: ', userEmail);
                let formData = {
                    "email": userEmail,
                };

                const response = await fetch(Get_All_Folders_API_URL, {
                    method: 'POST',
                    headers: {
                    'Content-Type': 'multipart/form-data',
                    },
                    body: JSON.stringify(formData),
                });

                data = await response.json();
                console.log('Data: ', data);
                const body = JSON.parse(data.body);
                console.log("Body: ", body);

                folders = body.folders;
                console.log("Folders: ", folders);
            } catch (error) {
                console.log('Error: ', error)
            }
            
            if (folders) {
                // setFolders(JSON.parse(storedFolders));
                const formattedFolders = folders
                    .filter(folder => folder !== "Outfits") // Remove "Outfits" - KEEP FOR NOW!
                    .map(folder => ({ name: folder }));

                console.log("Folders formatted: ", formattedFolders);
                setFolders(formattedFolders);
            } else {
                setFolders([{ name: "Pictures" }, { name: "Favorites" }]);
            }
        } catch (error) {
            console.error("Error loading folders:", error);
        }
    };

    const resetColorData = () => {
        setColorData(null);
    };

    useEffect(() => {
        if (colorData) {
            console.log('Updated colorData:', colorData);
        }
    }, [colorData]);

    // useEffect(() => {
    //     setColorData(null);
    //     setCoordinates({ x: 0, y: 0 });
    
    //     Image.getSize(imageURI, (width, height) => {
    //         let new_width = 300;
    //         let new_height = Math.round(height * (new_width / width));
    //         console.log(new_width);
    //         console.log(new_height);
    //         setImageDimensions({ width: new_width, height: new_height });
    //     }, (error) => {
    //         console.error('Error getting image dimensions:', error);
    //     });
    // }, [imageURI]); // Dependency array ensures it updates if the URI changes

    useEffect(() => {
        setColorData(null); // Reset color data when image changes
        setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes
        setErrorMessage(''); // Clear errors when image changes

        if (imageURI) {
            Image.getSize(imageURI, (width, height) => {
                console.log(`Original image dimensions: ${width}x${height}`);
                setOriginalImageDimensions({ width, height }); // Store original dimensions

                // Calculate display dimensions based on a fixed width (e.g., 300)
                // while maintaining aspect ratio.
                const displayWidth = 300; // Your desired display width
                const aspectRatio = height / width;
                const displayHeight = Math.round(displayWidth * aspectRatio);

                console.log(`Calculated display dimensions: ${displayWidth}x${displayHeight}`);
                setImageDimensions({ width: displayWidth, height: displayHeight }); // Set display dimensions

            }, (error) => {
                console.error('Error getting image dimensions:', error);
                setErrorMessage('Could not load image dimensions.');
                // Set fallback dimensions if getSize fails
                setOriginalImageDimensions({ width: 0, height: 0 });
                setImageDimensions({ width: 300, height: 300 });
            });
        } else {
            // Reset dimensions if imageURI becomes null/undefined
            setOriginalImageDimensions({ width: 0, height: 0 });
            setImageDimensions({ width: 300, height: 300 }); // Reset to default display size
        }
    }, [imageURI]); // Dependency array ensures it runs when imageURI changes

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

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
                            }}
                        >
                            <Image 
                                source={{ uri: imageURI }} 
                                style={{ 
                                    width: imageDimensions.width, // Set a fixed width for the image
                                    height: imageDimensions.height, // Set a fixed height for the image
                                    resizeMode: 'contain', // Maintain the aspect ratio
                                }} 
                            />

                        </TouchableOpacity>

                        {/* Display calculating color pop up */}
                        {isColorSelected ? (
                                <View style={[ styles.colorLoadingText]}>
                                    <Text>Color is being calculated...</Text>
                                </View>
                            ) : (
                                null
                            )
                        }

                        {/* Display a circle at the clicked coordinates */}
                        {colorData ? (
                            <View
                                style={[
                                    styles.highlightCircle,
                                    {
                                        left: coordinates.x - 15, // Adjust for the size of the circle (15px radius)
                                        top: coordinates.y - 15,  // Adjust for the size of the circle (15px radius)
                                    }
                                ]}
                            />
                            ) : (
                                null
                            )
                        }
                    </View>
        
                    {/*Display color data if available */}
                    {colorData ? (
                        <>
                            <TouchableOpacity
                                onPress={() => {
                                    resetColorData();
                                }}
                            >
                                <Text>Reset color or click screen again</Text>
                            </TouchableOpacity>
                        </>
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
                    value={colorData ? `Color Family: ${colorData.color_family}` : 'Color Family: click above'}
                />

                {saveButtonDisabled ? (
                        <TouchableOpacity
                        style={styles.SaveButton}
                        onPress={() => {
                                    loadFolders();
                                    setFolderModalVisible(true);
                                }
                            }
                        >
                            <Text style={styles.SaveButtonText}>Saving...</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                        style={styles.SaveButton}
                        onPress={() => {
                                    loadFolders();
                                    setFolderModalVisible(true);
                                }
                            }
                        >
                            <Text style={styles.SaveButtonText}>Save</Text>
                        </TouchableOpacity>
                    )
                }

                {/*Display color data if available */}
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={saveImageModal}
                    onRequestClose={() => {setImageSavedMessage(''); setSaveImageModal(false);;}}
                    >
                    <View style={styles.imageMessageContainer}>
                        <View style={styles.imageMessageButtonContainer}>
                            <View style={styles.imageMessageText}>
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={() => {setImageSavedMessage(''); setSaveImageModal(false);}} // Close modal without action
                                    >
                                        <Text style={styles.modalText}>{imageSavedMessage}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

                {/* Modal for saving to a folder   */}
                <Modal visible={folderModalVisible} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={styles.cleanModalView}>
                            <Text style={styles.modalTitle}>Select a Folder</Text>

                            <ScrollView style={styles.folderList}>
                                {Array.isArray(folders) && folders.length > 0 ? (
                                folders.map((folder, index) => (
                                    <TouchableOpacity
                                    key={folder.id || index}
                                    style={styles.folderItem}
                                    onPress={() => {
                                        console.log("Selected folder:", folder.name);
                                        saveImage(folder.name);
                                        setFolderModalVisible(false);
                                    }}
                                    >
                                    <Text style={styles.folderText}>{folder.name}</Text>
                                    </TouchableOpacity>
                                ))
                                ) : (
                                <Text style={styles.noFoldersText}>No folders found.</Text>
                                )}
                            </ScrollView>
                           
                            {/* Add new folder input ***New code*** */}
                            <View style={{ width: '100%', marginTop: 10 }}>
                            <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Or create a new folder:</Text>
                            
                            <TextInput
                                placeholder="Enter new folder name"
                                value={newFolderName}
                                onChangeText={setNewFolderName}
                                style={{
                                borderWidth: 1,
                                borderColor: '#ccc',
                                borderRadius: 8,
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                marginBottom: 10,
                                width: '100%',
                                }}
                            />

                            <TouchableOpacity
                                style={[styles.folderItem, { backgroundColor: '#000' }]}
                                onPress={() => {
                                if (newFolderName.trim()) {
                                    console.log("Saving to new folder:", newFolderName);
                                    saveImage(newFolderName.trim());
                                    setNewFolderName('');
                                    setFolderModalVisible(false);
                                } else {
                                    Alert.alert('Folder name required', 'Please enter a folder name.');
                                }
                                }}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Save to New Folder</Text>
                            </TouchableOpacity>
                            </View>
                            {/* Add new folder input ***New code*** */}

                            <TouchableOpacity style={styles.cancelButton} onPress={() => setFolderModalVisible(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </View>
        </ScrollView>
        
    );
};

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
        position: 'relative',
        marginTop:20,
    },
    colorLoadingText: {
        position: 'absolute',
        top: '50%',  // Position it at 50% of the container's height
        left: '50%',  // Position it at 50% of the container's width
        transform: [{ translateX: -150 }, { translateY: -100 }], // Offset the element by 50% of its own width/height to center it
        backgroundColor: 'rgba(255, 255, 255, 1)', // Optional: Add a background for better readability
        color: 'black', // Text color
        padding: 5,
        borderRadius: 10,
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center', // Ensure text is centered within the box
    },
    highlightCircle: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderRadius: 15, // Makes it circular
        backgroundColor: 'rgba(0, 255, 0, 0.5)', // Semi-transparent green
        borderWidth: 2,
        borderColor: 'green',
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
    ExColorName: {
        height: 50,
        width: '50%', 
        borderWidth: 2,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 20,
        marginHorizontal:'auto',
        fontWeight: 'bold',
        },
    ExColorHex: {
        height: 50,
        width: '60%', 
        borderWidth: 2,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 200,
        marginHorizontal:'auto',
        fontWeight: 'bold',
        },
    
    SaveButton: {
        width: '30%',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 5,
        marginHorizontal:140,
    },
    SaveButtonText: {
        color: '#fff',
        fontSize: 26,
        fontWeight: 'bold',
    },
    // Modal Styles for save image message
    imageMessageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)', // Semi-transparent background
    },
    imageMessageButtonContainer: {
        width: 300,
        padding: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    imageMessageText: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
      },
      scrollContent: {
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingBottom: 5,
        backgroundColor: 'white',
      },
      cleanModalView: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 10,
      },
      modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
      },
      folderList: {
        maxHeight: 250,
        width: '70%',
      },
      
      folderItem: {
        padding: 12,
        marginVertical: 6,
        backgroundColor: '#000',
        borderRadius: 10,
        alignItems: 'center',
      },
      
      folderText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
      },
      
      noFoldersText: {
        textAlign: 'center',
        padding: 10,
        color: '#888',
      },
      
      cancelButton: {
        marginTop: 15,
        paddingVertical: 1,
        width: '100%',
        alignItems: 'center',
      },
      
      cancelText: {
        fontSize: 16,
        color: '#000',
        fontWeight:'bold',
      },
      infoText: {
        marginBottom:10,
        fontWeight:'bold',
      }
      
      
});
