import React, { useState } from 'react';
import { View, Image, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native'; 
import * as ImagePicker from 'expo-image-picker';
import uploadIcon from './assets/upload-icon.png'; 

const ImageButton = ({ detectColors, setImageUri  }) => {

    const navigation = useNavigation(); // Initialize navigation

    // const [imageUri, setImageUri] = useState(null);
    const [cameraDecisionButtonVisible, setCameraDecisionButtonVisible] = useState(false);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            if (detectColors == true){
                navigation.navigate("Color Detection", { imageURI: result.assets[0].uri });
            } else {
                console.log("Updating Parent State with URI:", result.assets[0].uri);
                setImageUri(result.assets[0].uri);
            }
        }
        setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);
    };

    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status === 'granted') {
            let result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                quality: 1,
            });

            if (!result.canceled) {
                if (detectColors == true){
                    navigation.navigate("Color Detection", { imageURI: result.assets[0].uri });
                } else {
                    console.log("Updating Parent State with URI:", result.assets[0].uri);
                    setImageUri(result.assets[0].uri);
                }
            }
        } else {
            console.log('Camera permission denied');
        }
        setCameraDecisionButtonVisible(false);
    };

    const liveColorDetection = async () => {
        setCameraDecisionButtonVisible(false);
        navigation.navigate("Live Color Detection");
    };

    const cameraDecisionButton = () => {
        setCameraDecisionButtonVisible(true);
    };

    return(
        <View style={{ alignItems: 'center'}}>
            
            {/* "+" button code
                <TouchableOpacity 
                onPress={cameraDecisionButton}
                style={styles.uploadButton}
                >
                <Text style={styles.iconStyle}>+</Text>
            </TouchableOpacity> */}

            {/* Replace the round "+" button with the upload icon */}
            <TouchableOpacity onPress={cameraDecisionButton} style={styles.uploadButton}>
                <Image source={uploadIcon} style={styles.uploadIcon} />
            </TouchableOpacity>

            {/* <View style={styles.uploadContainer}>
                <ImageButton detectColors={true} onImageSelected={handleImageSelected} />
                <Text style={styles.uploadtesxt}>Upload Image</Text>
            </View> */}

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
                        <TouchableOpacity style={styles.buttonLiveColor} onPress={liveColorDetection}>
                            <Text>Live Camera Detection</Text>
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
    buttonLiveColor: {
        width: '100%', 
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: '#C6373C',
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

    // Code if we want to switch back to '+' button
    // plusButton: {
    //     width: 70,
    //     height: 70,
    //     borderRadius: 70/2,
    //     borderWidth: 1.5,
    //     borderColor: 'black',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     backgroundColor: '#f1f1f1',
    //     padding: 0,
    //     margin: 0
    // },
    // iconStyle: {
    //     color: 'black', // Set icon color to white or your preferred color
    //     fontSize: 40, // Set icon size if needed
    //     padding: 0,
    //     margin: 0,
    //     textAlign: 'center',
    //     lineHeight: 44, 
    // },
});

export default ImageButton;
