import React, { useState } from 'react';
import { View, Image, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native'; 
import * as ImagePicker from 'expo-image-picker';
import uploadIcon from './assets/upload-icon.png'; 

const ImageUploadButton = ({ onImageSelected }) => {
    const navigation = useNavigation();

    const [imageUri, setImageUri] = useState(null);
    const [cameraDecisionButtonVisible, setCameraDecisionButtonVisible] = useState(false);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            onImageSelected(result.assets[0].uri);
            setImageUri(result.assets[0].uri);
            navigation.navigate("Color Detection", { imageURI: result.assets[0].uri });
        }
        setCameraDecisionButtonVisible(false);
    };

    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status === 'granted') {
            let result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });

            if (!result.canceled) {
                setImageUri(result.assets[0].uri);
            }
        } else {
            console.log('Camera permission denied');
        }
        setCameraDecisionButtonVisible(false);
    };

    const cameraDecisionButton = () => {
        setCameraDecisionButtonVisible(true);
    };
// Function to process the selected image
    // const processImage = async () => {
    //     if (!imageUri) {
    //         setMessage('Please select an image first.');
    //         return;
    //     }

    //     const formData = new FormData();
    //     formData.append('image', {
    //         uri: imageUri,
    //         type: 'image/jpeg',  // Adjust the type based on the image format (JPEG, PNG, etc.)
    //         name: 'image.jpg',
    //     });
    //     formData.append('coordinates', JSON.stringify(coordinates))

    //     try {
    //         const response = await fetch("http://192.168.x.x:8000/api/detect_color/", {
    //             method: "POST",
    //             body: formData,
    //         });

    //         console.log("test 2");

    //         // Log the response to check its contents
    //         console.log("Response: ");
    //         console.log(response.data);

    //         if (response.status === 200) {
    //             const { message, image_path } = response.data;
    //             setMessage(message);  // Show the success message from Flask
    //         }
    //     } catch (error) {
    //         setMessage('Error processing the image.');
    //         console.error(error);
    //     }
    // };

    // const getClickCoords = (event) => {
    //     const { locationX, locationY } = event.nativeEvent;
    //     setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
    //     console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    // };
    return (
        <View style={{ alignItems: 'center' }}>
            {/* Replace the round "+" button with the upload icon */}
            <TouchableOpacity onPress={cameraDecisionButton} style={styles.uploadButton}>
                <Image source={uploadIcon} style={styles.uploadIcon} />
            </TouchableOpacity>
    
            {/* Modal for Camera Selection */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={cameraDecisionButtonVisible}
                onRequestClose={() => setCameraDecisionButtonVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalView}>
                        <TouchableOpacity style={styles.button} onPress={openCamera}>
                            <Text>Open Camera</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button} onPress={pickImage}>
                            <Text>Open Camera Roll</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.button, styles.buttonClose]} 
                            onPress={() => setCameraDecisionButtonVisible(false)}
                        >
                            <Text>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );    
};  

const styles = StyleSheet.create({ 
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
    buttonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'black',
    },
    
    uploadButton: {
        width: 90,
        height: 90,
        borderRadius: 35, 
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent', 
    },
    uploadIcon: {
        width: 60,
        height: 60,
        resizeMode: 'contain', 
    },
});

export default ImageUploadButton;
