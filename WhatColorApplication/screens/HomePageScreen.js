import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  

export default function HomePageScreen() {
  const navigation = useNavigation(); // Initialize navigation

    const [imageUri, setImageUri] = useState(null);
    const [cameraDecisionButtonVisible, setCameraDecisionButtonVisible] = useState(false); // Variable to show modal the select way to upload image

    // Function to upload image from photo gallary
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({ // Allows image to be picked from photo gallary
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 1,
        });
      
        if (!result.canceled) {
          setImageUri(result.assets[0].uri);
        }
        setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);
        navigation.navigate("Color Detection", { imageURI: result.assets[0].uri });
    };

    // Function to upload image from taking a camera 
    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync(); // Allows image to be taken from camera
        if (status === 'granted') { 
            let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            });

            setCameraDecisionButtonVisible(!cameraDecisionButtonVisible);

            if (!result.canceled) {
                setImageUri(result.assets[0].uri);
                navigation.navigate("Color Detection", { imageURI: result.assets[0].uri });
            }
        } else {
            console.log('Camera permission denied');
        }
    };

    // Modulates the visibility of the modal to select way to upload image
    const cameraDecisionButton = async () => {
        setCameraDecisionButtonVisible(true);
    };

    return(
      <View style={styles.container}>
        <View style={{ alignItems: 'center'}}>
            
            <TouchableOpacity // Upload button
                onPress={cameraDecisionButton}
                style={styles.plusButton}
                >
                <Text style={styles.iconStyle}>+</Text>
            </TouchableOpacity>

            <Modal // Modal to select way to upload image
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

        </View>
      </View>
    );
    
}

const styles = StyleSheet.create ({ 
  container: {
    flex: 1,
    backgroundColor: '#ffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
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