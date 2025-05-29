import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, SafeAreaView } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { useNavigation } from "@react-navigation/native";

import * as ImageManipulator from 'expo-image-manipulator';


const LiveColorDetection = () =>{
  const navigation = useNavigation();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isColorSelected, setIsColorSelected] = useState(false);  
  const [colorData, setColorData] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraType, setCameraType] = useState("back");
  const [photo, setPhoto] = useState(null);
  const cameraRef = useRef(null);

  const Detect_color_API = 'https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/detect';

  useEffect(() => {
    setIsCapturing(false);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        // Check the current camera and microphone permissions
        const cameraPermission = await Camera.getCameraPermissionsAsync();
        const microphonePermission =
          await Camera.getMicrophonePermissionsAsync();
 
        console.log("Camera Permission:", cameraPermission.status);
        console.log("Microphone Permission:", microphonePermission.status);
 
        // If permissions are already granted, update state
        if (
          cameraPermission.status === "granted" &&
          microphonePermission.status === "granted"
        ) {
          setHasPermission(true);
          return;
        }
 
        // If status is 'undetermined' or 'denied', explicitly request permissions
        if (
          cameraPermission.status === "undetermined" ||
          microphonePermission.status === "undetermined" ||
          cameraPermission.status === "denied" ||
          microphonePermission.status === "denied"
        ) {
          const { status: newCameraStatus } =
            await Camera.requestCameraPermissionsAsync();
          const { status: newMicrophoneStatus } =
            await Camera.requestMicrophonePermissionsAsync();
 
          console.log("New Camera Status:", newCameraStatus);
          console.log("New Microphone Status:", newMicrophoneStatus);
 
          if (
            newCameraStatus === "granted" &&
            newMicrophoneStatus === "granted"
          ) {
            setHasPermission(true);
          } else {
            Alert.alert(
              "Permissions Required",
              "Camera and microphone access are needed to record videos.",
              [{ text: "OK" }]
            );
            setHasPermission(false);
          }
        }
      } catch (error) {
        console.error("Error requesting permissions:", error);
      }
    })();
  }, []);

  const [isProcessing, setIsProcessing] = useState(false);


  useEffect(() => {
    let intervalId;

    if (isCapturing && !isProcessing) {
      intervalId = setInterval(async () => {
        await takePicture();
      }, 500);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isCapturing, isProcessing]);

  const takePicture = async () => {
    if (cameraRef.current && !isProcessing) {
      setIsProcessing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync();

        const resized = await ImageManipulator.manipulateAsync(
          photo.uri,
          [{ resize: { width: 300, height: 300 } }], // or height
          { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
        );

        console.log("Resized image URI:", resized.uri);
        setPhoto(resized.uri);
        // setPhoto(photo.uri);
        console.log("Photo taken:", photo.uri);
        await processImageColors(photo.uri);
      } catch (error) {
        console.error("Error taking picture:", error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const processImageColors = async (image) => {
      console.log('Processing image colors...');
        if (!image) {
            setErrorMessage("Image URI is missing");
            setIsColorSelected(false);
            return;
        }
        const blob = await getBlobFromUri(image);
        console.log('Image: ', image);
        console.log('Blob: ', blob);
        const formData = new FormData();
        const userEmail = 'demo@gmail.com';
        // Convert image URI to a file format that fetch can accept
        const file = {
            uri: image,
            name: 'image.jpg',
            type: 'image/jpeg',
        };
        formData.append('image-1', file);
        formData.append('user_email', userEmail);
        formData.append('coordinates', JSON.stringify({
            "image-1": [
                { x: 0, y: 0 },  // You can add more coordinates if needed
            ],
        }));
        console.log('FormData: ', formData);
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

    const getBlobFromUri = async (uri) => {
      const response = await fetch(uri);
      const blob = await response.blob();
      return blob;
    };

  if (hasPermission === null) {
    return <View><Text>Requesting permission...</Text></View>;
  }
  if (hasPermission === false) {
    return <View><Text>No access to camera or microphone</Text></View>;
  }

  return (
    <SafeAreaView style={styles.container}>
      

      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={cameraType}
        mode="picture" // Ensure mode is set to video
        
      >
        <TouchableOpacity style={styles.topBar} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {colorData && (
          <View style={styles.colorInfo}>
            <View style={styles.colorBox}>
              <Text style={styles.boxLabel}>Name:</Text>
              <Text style={styles.boxValue}>{colorData.color_name}</Text>
            </View>

            <View style={styles.colorBox}>
              <Text style={styles.boxLabel}>Color Family:</Text>
              <Text style={styles.boxValue}>{colorData.color_family}</Text>
            </View>
          </View>
        )}

        <View style={styles.plusOverlay}>
          <Text style={styles.plusText}>+</Text>
        </View>

        <View style={styles.controlLayout}>
        

          <View style={styles.recordButtonContainer}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setIsCapturing(prev => !prev)}
            >
              <Text style={styles.buttonText}>{isCapturing ? 'Stop' : 'Start'}</Text>
            </TouchableOpacity>
          </View>
 
          <View style={styles.flipButtonContainer}>
            
          </View>
        </View>
      </CameraView>
     
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  camera: {
    flex: 1,
    justifyContent: "flex-end",
  },
  header: {
    width: "100%",
    padding: "2%",
    flex: 1,
  },
  videoContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  videoPreview: {
    width: "100%",
    height: "100%",
  },
  previewButtons: {
    alignItems: "center",
    paddingHorizontal: "8%",
    marginTop: "10%",
  },
  flipButton: {
    paddingHorizontal: "5%",
  },
  controlLayout: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom:'10',
  },
  recordButtonContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "10%",
  },
  flipButtonContainer: {
    justifyContent: "flex-end",
    alignItems: "flex-end",
    marginRight: "2%",
  },
  recordButton: {
    backgroundColor: "red",
    borderRadius: 50,
    marginBottom: "50%",
  },
  recordingButton: {
    backgroundColor: "red", 
  },
  plusOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }], // half of icon size
    zIndex: 10,
  },
  plusText: {
    fontSize: 48,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    lineHeight: 48, // to center the text vertically
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  loadingText: {
    fontSize: 18,
    marginBottom: 20,
    color: "#333",
  },
  topBar: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 10,
  },
  backText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
  },
  colorInfo: {
    backgroundColor: '#717171',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
    padding: 1,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    color: '#fff',
  },
  
  controlButton: {
  backgroundColor: '#000',
  paddingVertical: 12,
  paddingHorizontal: 24,
  borderRadius: 8,
  alignSelf: 'center',
  marginTop: 16,
},
colorBox: {
  borderWidth: 2,
  borderColor: '#000',
  borderRadius: 10,
  paddingVertical: 8,
  paddingHorizontal: 16,
  marginVertical: 8,
  backgroundColor: '#fff',
  alignItems: 'center',
  minWidth: '80%',
},
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  boxLabel: {
    color: 'Black',
    fontSize: 16,
    fontWeight: '600',
  },
  boxValue: {
    color: 'Black',
    fontSize: 16,
    fontWeight: '600',
  },
  
});
 
export default LiveColorDetection;