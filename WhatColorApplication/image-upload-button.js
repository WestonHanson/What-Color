import React, { useState } from 'react';
import { View, Image, Text, TouchableOpacity, Alert, Modal, StyleSheet } from 'react-native';
// import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
// import Icon from 'react-native-vector-icons/Feather'; //https://github.com/oblador/react-native-vector-icons/blob/master/README.md

const ImageButton = () => {

    const [imageUri, setImageUri] = useState(null);
    const [cameraDecisionButtonVisible, setCameraDecisionButtonVisible] = useState(false);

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

    return(
        <View style={{ alignItems: 'center'}}>

            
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
                            <TouchableOpacity 
                                style={[styles.button, styles.buttonClose]}
                                onPress={() => setCameraDecisionButtonVisible(!cameraDecisionButtonVisible)}
                                >
                                <Text>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                        
                    </View>
            </Modal>
            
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
