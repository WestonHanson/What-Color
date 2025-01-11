import React, { useState } from 'react';
import { View, Image, Text, TouchableOpacity, Alert, Modal, StyleSheet } from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';

const ImageButton = () => {

    const [imageUri, setImageUri] = useState(null);
    const [cameraDecisionButtonVisible, setCameraDecisionButtonVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [circleCoords, setCircleCoords] = useState('');
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 })

    const API_URL = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/user/createuser';

    const pickImage = async () => {
        console.log("Pick image test");
        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 1,
        });
      
        if (!result.canceled) {
          setImageUri(result.assets[0].uri);
        }
        setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);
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
        setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);
    };

    const cameraDecisionButton = async () => {
        setCameraDecisionButtonVisible(true);
    };

    // Function to process the selected image
    const processImage = async () => {

        console.log(`coord or cirlce: ${circleCoords}`)
        console.log("Test line 1");
        if (!imageUri) {
            setMessage('Please select an image first.');
            return;
        }

        const formData = new FormData();
        formData.append('image', {
            uri: imageUri,
            type: 'image/jpeg',  // Adjust the type based on the image format (JPEG, PNG, etc.)
            name: 'image.jpg',
        });
        formData.append('coordinates', JSON.stringify(coordinates))
        formData.append('circle_or_coordinates', JSON.stringify(circleCoords))

        try {
            // const response = await axios.post('http://10.0.2.2:5000/process-image', formData, {
            // headers: {
            //     'Content-Type': 'multipart/form-data',
            // },
            // });
            const response = await fetch("http://192.168.x.x:8000/api/detect_color/", {
                method: "POST",
                body: formData,
            });

            console.log("test 2");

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

    const getClickCoords = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        setCircleCoords('Coordinates');
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    };

    const getAPIFunction = async () => {
        try {
            const response = await axios.get(`${API_URL}`);
            
            // Log the full response to understand its structure
            console.log('Full Response:', response.data);
    
            // Parse the nested body field
            const body = JSON.parse(response.data.body);
            const email = body.user.email;
            const fullName = body.user.fullname;
            const password = body.user.password;
    
            console.log('Email:', email);
            console.log('Full Name:', fullName);
            console.log('Password:', password);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const postAPIFunction = async () => {
        const userInformation = {
            email: 'Username',
            fullname: 'Full Name',
            password: 'passw0rd!',
        };

        const response = await axios.post(API_URL, userInformation)
            .then(response => {
                console.log('Response:', response.data);
            })
            .catch(error => {
                console.error('Error:', error);
            })
    };
    

    return(
        <View style={{ alignItems: 'center'}}>

            
            <TouchableOpacity 
                onPress={postAPIFunction}
                style={styles.plusButton}
                >
                <Text style={styles.iconStyle}>Test button</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
                onPress={cameraDecisionButton}
                style={styles.plusButton}
                >
                <Text style={styles.iconStyle}>+</Text>
            </TouchableOpacity>

            <Modal
                animationType = 'fade'
                transparent = {true}
                visible = {cameraDecisionButtonVisible}
                onRequestClose={() => {setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);}}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalView}>
                            <TouchableOpacity style={styles.button} onPress={openCamera}>
                                <Text>Open Camera</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.button} onPress={pickImage}>
                                <Text>Open Camera Roll</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, styles.buttonClose]}>
                                <Text>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
            </Modal>

            <View>
                <TouchableOpacity
                    onPress={(event) => {
                        getClickCoords(event);
                        processImage();
                    }}
                    >
                <Image source={{ uri: imageUri }} style={{ width: 300, height: 200, marginRight: 0, padding: 0}} />
                </TouchableOpacity>
                <Text>Coordinates: ({coordinates.x.toFixed(2)}, {coordinates.y.toFixed(2)})</Text>
            </View>
            
            
            <Image source={{ uri: imageUri }} style={{ width: 300, height: 200, marginRight: 0, padding: 0}} />

        </View>

            
    );
    
}

const styles = StyleSheet.create ({ 
    plusButton: {
        width: 70,
        height: 70,
        borderRadius: 70/2,
        borderWidth: 1.5,
        borderColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f1f1f1',
        padding: 0,
        margin: 0
    },
    iconStyle: {
        color: 'black', // Set icon color to white or your preferred color
        fontSize: 40, // Set icon size if needed
        padding: 0,
        margin: 0,
        textAlign: 'center',
        lineHeight: 44, 
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.15)',
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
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
        borderRadius: 20,
        padding: 10,
        elevation: 2,
        marginVertical: 5,
        backgroundColor: 'white',
        borderColor: 'black',
        borderWidth: 0.4,
    },
    buttonClose: {
        borderColor: 'black',
    },
});

export default ImageButton;
