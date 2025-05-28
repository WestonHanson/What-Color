import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import ImageButton from '../image-upload-button';
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import * as FileSystem from 'expo-file-system';

import { useIsFocused } from '@react-navigation/native';
import CustomHeader from './CustomHeader';
import NavBar from './NavBar';
import match from '../assets/match.png'; // Path to match icon

export default function ColorDetectionPage() {
  // Page after uploading an image from home page

  const navigation = useNavigation();

  const [imageUriFirst, setImageUriFirst] = useState(null); // State to store the selected image URI
  const [imageUriSecond, setImageUriSecond] = useState(null);
  const [imageUriThird, setImageUriThird] = useState(null); // State to store the selected image URI
  const [imageUriFourth, setImageUriFourth] = useState(null);
  const [imageUriFifth, setImageUriFifth] = useState(null);

  // Using hashmap to store images and coordinates Test
  const [imageES6Map, setImageES6Map] = useState(new Map());
  const [mapContainsImage, setMapContainsImage] = useState(false);

  const route = useRoute(); // Uses route to get the URI sent in the parameter
  const { imageURI } = route.params || {}; // Sets image URI from parameters - MIGHT NOT NEED
  const [message, setMessage] = useState(''); // Error or success message from API
  const [coordinates, setCoordinates] = useState([]);
  const [imageLables, setImageLables] = useState([]); // Variable to set all the lables for each compared image
  const [comparisonData, setComparisonData] = useState(''); // Track state for color comparison response

  const [labelModalVisible, setLabelModalVisible] = useState(false);
  const [pendingImageUri, setPendingImageUri] = useState(null);
  const [imageLabelMap, setImageLabelMap] = useState(new Map());
  const [typedLabel, setTypedLabel] = useState('');
  const [isButtonDisabled, setIsButtonDisabled] = useState(false); // Track state for sign up button
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [folders, setFolders] = useState([]);
  const [outfitName, setOutfitName] = useState('');
  const [savingOutfit, setSavingOutfit] = useState(false); // Track state for saving button
  const [savingOutfitsAlert, setSavingOutfitsAlert] = useState(false); // Track state for saving button alert in case the saving outfit fails
  const [imageSavedMessage, setImageSavedMessage] = useState(''); // Track error message for saving button alert

  const [imageDimensions, setImageDimensions] = useState({ width: 300, height: 300 })
  const [originalImageDimensions, setOriginalImageDimensions] = useState({ width: 0, height: 0 }); // Dimensions of the ORIGINAL image file

  const [comparisonProcessing, setComparisonProcessing] = useState(false); // Set 'build' to 'building...' when using color algorithm
  const [comparisonprocessingAlert, setComparisonprocessingAlert] = useState(false); // Tracks if processing of color algorithm failed or not
  const [comparisonprocessingAlertMessage, setComparisonprocessingAlertMessage] = useState(''); // Sets error message of color algoithm alert

  const Save_Outfit_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/upload";
  const Detect_color_API = 'https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/detect'; //AWS API URL for detecting colors
  const Color_Alorithm_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/color-algorithm";

  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      // Reset states when screen comes into focus
      setCoordinates([]);
      setImageUriFirst(null);
      setImageUriSecond(null);
      setImageUriThird(null);
      setImageUriFourth(null);
      setImageUriFifth(null);
      setImageES6Map(new Map());
      setComparisonData('');
      setComparisonProcessing(false);
      setSavingOutfit(false);
      setImageLabelMap(new Map());
    }
  }, [isFocused]);


  const getClickCoordinate = (event, imageURL) => {
    const { locationX, locationY } = event.nativeEvent;

    const visualCoordinates = {
        x: parseFloat(locationX.toFixed(0)),
        y: parseFloat(locationY.toFixed(0)),
    };

    // Store visual coordinates (for circle, feedback, etc.)
    setCoordinates(prev => [...(Array.isArray(prev) ? prev : []), visualCoordinates]);

    // --- Dimension Data Check ---
    const displayedWidth = imageDimensions?.width;
    const displayedHeight = imageDimensions?.height;
    const originalWidth = originalImageDimensions?.width;
    const originalHeight = originalImageDimensions?.height;

    if (!originalWidth || !originalHeight || !displayedWidth || !displayedHeight) {
        console.error("Cannot calculate coordinates: Image dimensions not loaded or invalid.");
        return;
    }

    // --- Scaling Calculation ---
    const scaleX = displayedWidth / originalWidth;
    const scaleY = displayedHeight / originalHeight;
    const scale = Math.min(scaleX, scaleY);

    const renderedWidth = originalWidth * scale;
    const renderedHeight = originalHeight * scale;

    const offsetX = (displayedWidth - renderedWidth) / 2;
    const offsetY = (displayedHeight - renderedHeight) / 2;

    const clickXOnRendered = locationX - offsetX;
    const clickYOnRendered = locationY - offsetY;

    if (clickXOnRendered < 0 || clickXOnRendered > renderedWidth ||
        clickYOnRendered < 0 || clickYOnRendered > renderedHeight) {
        console.warn("Click was outside the rendered image bounds (in padding).");
        return;
    }

    const finalX = clickXOnRendered / scale;
    const finalY = clickYOnRendered / scale;

    const clampedX = Math.max(0, Math.min(originalWidth - 1, finalX));
    const clampedY = Math.max(0, Math.min(originalHeight - 1, finalY));

    const apiCoordinates = {
        x: parseFloat(clampedX.toFixed(0)),
        y: parseFloat(clampedY.toFixed(0)),
    };

    console.log(`Original Dims: ${originalWidth}x${originalHeight}`);
    console.log(`Displayed Dims: ${displayedWidth}x${displayedHeight}`);
    console.log(`Rendered Dims: ${renderedWidth.toFixed(2)}x${renderedHeight.toFixed(2)}`);
    console.log(`Scale: ${scale.toFixed(4)}`);
    console.log(`Offsets: ${offsetX.toFixed(2)}, ${offsetY.toFixed(2)}`);
    console.log(`Clicked View Coords: ${visualCoordinates.x}, ${visualCoordinates.y}`);
    console.log(`Calculated API Coords: ${apiCoordinates.x}, ${apiCoordinates.y}`);

    // Call both functions if needed
    handleAddCoordinates(imageURL, apiCoordinates);  // Optional chaining in case it's not needed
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

    setComparisonProcessing(true);

    const images = getAllImages();
    const userEmail = await SecureStore.getItemAsync('mySecretKey1');
    console.log("Images:", images);

    const allHexColors = [];

    // Detecting hex codes from each image
    for (const [imageURI, coordinates] of images) {
      console.log("Enter into for loop");
  
      const formData = new FormData();
  
      formData.append('image-1', {
        uri: imageURI,
        name: 'image.jpg',
        type: 'image/jpeg',
      });
  
      formData.append('user_email', userEmail);
      formData.append('coordinates', JSON.stringify({
        "image-1": coordinates
      }));
      console.log("Check2");
      try {
        console.log('Uploading for image:', imageURI);
  
        const response = await fetch(Detect_color_API, {
          method: 'POST',
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        });
  
        const data = await response.json();
        console.log('Response for image:', imageURI, data);
        const imageResults = data.results.images[0].detections[0];
        console.log('Image results:', imageResults);
        const colorName = imageResults.color_name;
        console.log('color_name:', colorName);
        const colorFamily = imageResults.roygbiv;
        console.log('Color family:', colorFamily);
  
        const detections = data.results.images[0].detections;
  
        detections.forEach(det => {
          allHexColors.push(det.hex);
        });
  
      } catch (err) {
        console.log('Error for image:', imageURI, err);
        setComparisonprocessingAlertMessage("Some colors were not detected. Try again.");
        setComparisonProcessing(false);
        setComparisonprocessingAlert(true);
      }
    }

    console.log("All Colors:", allHexColors);

    // Using compare image algorithm

    try {

      const response = await fetch(Color_Alorithm_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hex: allHexColors,
        }),
      });

      // Check if the response is successful
      if (response.ok) {
        const data = await response.json();
        console.log('Response:', data);

        setComparisonData(data);
        setComparisonProcessing(false);

      } else {
        console.log('Error:', response.status); // Log response status for error checking
        setComparisonprocessingAlertMessage('Something went wrong with building the outfit. Try again.');
        setComparisonProcessing(false);
        setComparisonprocessingAlert(true);
      }
    } catch (error) {
      console.log('Error detecting colors:', error); // Log any error that occurs during the fetch request
      setComparisonprocessingAlertMessage('Something went wrong with building the outfit. Try again.');
      setComparisonProcessing(false);
      setComparisonprocessingAlert(true);
    }
  };

  const handleAddImage = async (imageURL) => {
    setImageES6Map((previousMap) => {
      const newMap = new Map(previousMap);

      const newCoorindates = [];

      newMap.set(imageURL, newCoorindates);

      setImageES6Map(newMap);
    });
  };

  const handleAddCoordinates = (imageURL, newCoordinates) => {
    console.log("Adding coordinates for image:", imageURL, "Coordinates:", newCoordinates);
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

  // Function to save all compared images to the backend
  const saveComparedImages = async (outfitName) => {
    console.log("Save compared images is not complete");
    const imageList = getAllImages();
    console.log(imageList);

    // Function to generate a map of key value pairs (image number and url converted to base64)
    const generateImageList = async (imageES6Map) => {
      const imageEntries = Array.from(imageES6Map.keys());

      const base64Images = await Promise.all(
        imageEntries.map(async (imageURL, index) => {
          const base64 = await convertImageToBase64(imageURL);
          const label = imageLabelMap.get(imageURL);
          return { [label]: base64 };
        })
      );

      return base64Images.reduce((acc, obj) => Object.assign(acc, obj), {});
    };

    const generatedList = await generateImageList(imageES6Map);
    console.log("Image list:", generatedList);

    try {
      // Generate a unique filename
      const timestamp = new Date().getTime();
      const filename = `photo_${timestamp}.jpg`;
      // User email (you might want to get this from your auth system)
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      // Prepare the request
      const request = {
        email: userEmail,
        filename: filename,
        list: generatedList,
        folder: "Outfits",
        outfit_name: outfitName,
        comparison_results: comparisonData,
      };
      console.log("request: ", request);
      console.log(filename);
      // Make the API request
      const response = await fetch(Save_Outfit_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: JSON.stringify(request)
      });
      const responseData = await response.json();
      console.log("Response: ", responseData);
      if (response.ok) {
        console.log(`Upload successful! File saved as ${responseData.filename}`);
        setImageSavedMessage('Image saved correctly!');
        // setSavingOutfitsAlert(true);
        setIsButtonDisabled(false);
      } else {
        console.log(`Upload failed: ${responseData.message || responseData.error}`);
        setImageSavedMessage('Image did not save. Please try again or use a differnt image!');
        setIsButtonDisabled(false);
        // setSavingOutfitsAlert(true);
      }
    } catch (error) {
      setImageSavedMessage('Image did not save. Try and build the outfit first and try again.');
      setIsButtonDisabled(false);
      console.log(`Error: ${error.message}`);
      // setSavingOutfitsAlert(true);
    } finally {
      setSavingOutfit(false);
      setSavingOutfitsAlert(true);
    }
  };

  const convertImageToBase64 = async (uri) => {
    try {
      const base64Data = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return base64Data;
    } catch (error) {
      console.log('Error converting image to base64:', error);
    }
  };

  const getAllImages = () => {
    console.log("Getting all images.");
    console.log('Map: ', Array.from(imageES6Map.entries()));
    return (Array.from(imageES6Map.entries()));
  };

  useEffect(() => {
    if (imageES6Map) {
      console.log('Map: ', Array.from(imageES6Map.entries()));
    }
  }, [imageES6Map]);

  useEffect(() => {
    setCoordinates([]);
  }, [imageUriFirst]);

  useEffect(() => {
    setCoordinates([]);
  }, [imageUriFifth]);

  useEffect(() => {
    setMapContainsImage(!mapContainsImage);
  }, [imageES6Map]);

  // Use effects to set the image dimensions of all images 
  useEffect(() => {
    setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes

    if (imageUriFirst) {
        Image.getSize(imageUriFirst, (width, height) => {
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
  }, [imageUriFirst]); // Dependency array ensures it runs when imageURI changes

  useEffect(() => {
      setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes

      if (imageUriSecond) {
          Image.getSize(imageUriSecond, (width, height) => {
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
  }, [imageUriSecond]); // Dependency array ensures it runs when imageURI changes

  useEffect(() => {
      setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes

      if (imageUriThird) {
          Image.getSize(imageUriSecond, (width, height) => {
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
  }, [imageUriSecond]); // Dependency array ensures it runs when imageURI changes

  useEffect(() => {
      setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes

      if (imageUriFourth) {
          Image.getSize(imageUriFourth, (width, height) => {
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
  }, [imageUriFourth]); // Dependency array ensures it runs when imageURI changes

  useEffect(() => {
      setCoordinates({ x: 0, y: 0 }); // Reset coordinates when image changes

      if (imageUriFifth) {
          Image.getSize(imageUriFifth, (width, height) => {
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
  }, [imageUriFifth]); // Dependency array ensures it runs when imageURI changes


    return (
      <SafeAreaView style={styles.safeArea}>
        {/* Top navigation header */}
        <CustomHeader title="Build Outfit" showLogo={false} showMenuIcon={true} />
        <ScrollView style={{ backgroundColor: '#fff' }}>
          <Modal visible={labelModalVisible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalView}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Enter a Label</Text>
                <TextInput
                  placeholder="Type label (e.g., Pants, Shirt)"
                  value={typedLabel}
                  onChangeText={setTypedLabel}
                  style={{
                    borderWidth: 1,
                    borderColor: '#ccc',
                    width: '100%',
                    padding: 10,
                    borderRadius: 5,
                    marginBottom: 10,
                  }}
                />
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: '#000' }]}
                  onPress={() => {
                    if (pendingImageUri && typedLabel.trim() !== '') {
                      setImageLabelMap(prev => new Map(prev).set(pendingImageUri, typedLabel.trim()));
                      setLabelModalVisible(false);
                      setTypedLabel('');
                    }
                  }}
                >
                  <Text style={{ color: 'white' }}>Confirm</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, { marginTop: 5 }]}
                  onPress={() => {
                    setLabelModalVisible(false);
                    setTypedLabel('');
                  }}
                >
                  <Text>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <View style={styles.container}>
            <View style={styles.header}>
              
            </View>

            <View>
              <View style={styles.uploadContainer}>
                <View style={styles.imageOneContainer}>
                  {imageUriFirst ? (
                    <>
                      <View style={{ position: 'relative' }}>
                        <TouchableOpacity onPress={(event) => {
                          // Clear previous coordinates for this image so only the latest is shown
                          setImageES6Map(prevMap => {
                            const newMap = new Map(prevMap);
                            newMap.set(imageUriFirst, []); // Clear previous
                            return newMap;
                          });
                          getClickCoordinate(event, imageUriFirst);
                        }}>
                          <Image
                            source={{ uri: imageUriFirst }}
                            style={styles.imageOne}
                            onLoad={() => handleAddImage(imageUriFirst)}
                          />
                        </TouchableOpacity>

                        {/* Show highlight circle at the correct position */}
                        {imageES6Map && imageES6Map.has(imageUriFirst) && (() => {
                          const coords = imageES6Map.get(imageUriFirst);
                          // Always use the last coordinate (most recent click)
                          const last = coords && coords.length > 0 ? coords[coords.length - 1] : null;
                          if (last && (last.x !== 0 || last.y !== 0)) {
                            // Calculate scale between original and displayed image
                            const displayWidth = styles.imageOne.width;
                            const displayHeight = styles.imageOne.height;
                            const origWidth = originalImageDimensions.width;
                            const origHeight = originalImageDimensions.height;
                            let scaleX = 1, scaleY = 1;
                            if (origWidth && origHeight) {
                              scaleX = displayWidth / origWidth;
                              scaleY = displayHeight / origHeight;
                            }
                            // Position the circle using scaled coordinates
                            const left = last.x * scaleX - 15;
                            const top = last.y * scaleY + 30;
                            return (
                              <View
                                style={[
                                  styles.highlightCircle,
                                  {
                                    top,
                                    left,
                                  },
                                ]}
                              />
                            );
                          }
                          return null;
                        })()}
                      </View>

                      {imageLabelMap.has(imageUriFirst) && (
                        <Text style={styles.labelText}>{imageLabelMap.get(imageUriFirst)}</Text>
                      )}
                      <TouchableOpacity
                        style={styles.resetButtonContainer}
                        onPress={() => {
                          setImageUriFirst(null);
                          setImageLabelMap((prev) => {
                            const newMap = new Map(prev);
                            newMap.delete(imageUriFirst);
                            return newMap;
                          });
                        }}
                      >
                        <Text style={styles.resetText}>Reset Image</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <ImageButton
                        detectColors={false}
                        setImageUri={(uri) => {
                          setPendingImageUri(uri);
                          setImageUriFirst(uri);
                          setLabelModalVisible(true);
                        }}
                      />
                      <Text style={styles.uploadText}>Upload Image</Text>
                    </>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.imageTwoContainer}>
              <View>
                {imageUriSecond ? (
                  <>
                    <View style={{ position: 'relative' }}>
                      <TouchableOpacity onPress={(event) => {
                        setImageES6Map(prevMap => {
                          const newMap = new Map(prevMap);
                          newMap.set(imageUriSecond, []); // Clear previous
                          return newMap;
                        });
                        getClickCoordinate(event, imageUriSecond);
                      }}>
                        <Image
                          source={{ uri: imageUriSecond }}
                          style={styles.imageOne}
                          onLoad={() => handleAddImage(imageUriSecond)}
                        />
                      </TouchableOpacity>

                      {/* Show highlight circle at the correct position */}
                      {imageES6Map && imageES6Map.has(imageUriSecond) && (() => {
                        const coords = imageES6Map.get(imageUriSecond);
                        const last = coords && coords.length > 0 ? coords[coords.length - 1] : null;
                        if (last && (last.x !== 0 || last.y !== 0)) {
                          // Calculate scale between original and displayed image
                          const displayWidth = styles.imageOne.width;
                          const displayHeight = styles.imageOne.height;
                          const origWidth = originalImageDimensions.width;
                          const origHeight = originalImageDimensions.height;
                          let scaleX = 1, scaleY = 1;
                          if (origWidth && origHeight) {
                            scaleX = displayWidth / origWidth;
                            scaleY = displayHeight / origHeight;
                          }
                          // Position the circle using scaled coordinates
                          const left = last.x * scaleX - 15;
                          const top = last.y * scaleY + 30; // <-- Fix: remove "+ 30"
                          return (
                            <View
                              style={[
                                styles.highlightCircle,
                                {
                                  top,
                                  left,
                                },
                              ]}
                            />
                          );
                        }
                        return null;
                      })()}
                    </View>

                    {imageLabelMap.has(imageUriSecond) && (
                      <Text style={styles.labelText}>{imageLabelMap.get(imageUriSecond)}</Text>
                    )}
                    <TouchableOpacity
                      style={styles.resetButtonContainer}
                      onPress={() => {
                        setImageUriSecond(null);
                        setImageLabelMap((prev) => {
                          const newMap = new Map(prev);
                          newMap.delete(imageUriSecond);
                          return newMap;
                        });
                      }}
                    >
                      <Text style={styles.resetText}>Reset Image</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <ImageButton
                      detectColors={false}
                      setImageUri={(uri) => {
                        setPendingImageUri(uri);
                        setImageUriSecond(uri);
                        setLabelModalVisible(true);
                      }}
                    />
                    <Text style={styles.uploadText}>Upload Image</Text>
                  </>
                )}
              </View>
            </View>

            <View style={styles.imageThreeContainer}>
              <View>
                {imageUriThird ? (
                  <>
                    <View style={{ position: 'relative' }}>
                      <TouchableOpacity onPress={(event) => {
                        setImageES6Map(prevMap => {
                          const newMap = new Map(prevMap);
                          newMap.set(imageUriThird, []);
                          return newMap;
                        });
                        getClickCoordinate(event, imageUriThird);
                      }}>
                        <Image
                          source={{ uri: imageUriThird }}
                          style={styles.imageOne}
                          onLoad={() => handleAddImage(imageUriThird)}
                        />
                      </TouchableOpacity>
                      {imageES6Map && imageES6Map.has(imageUriThird) && (() => {
                        const coords = imageES6Map.get(imageUriThird);
                        const last = coords && coords.length > 0 ? coords[coords.length - 1] : null;
                        if (last && (last.x !== 0 || last.y !== 0)) {
                          const displayWidth = styles.imageOne.width;
                          const displayHeight = styles.imageOne.height;
                          const origWidth = originalImageDimensions.width;
                          const origHeight = originalImageDimensions.height;
                          let scaleX = 1, scaleY = 1;
                          if (origWidth && origHeight) {
                            scaleX = displayWidth / origWidth;
                            scaleY = displayHeight / origHeight;
                          }
                          const left = last.x * scaleX - 15;
                          const top = last.y * scaleY + 30;
                          return (
                            <View
                              style={[
                                styles.highlightCircle,
                                {
                                  top,
                                  left,
                                },
                              ]}
                            />
                          );
                        }
                        return null;
                      })()}
                    </View>

                    {imageLabelMap.has(imageUriThird) && (
                      <Text style={styles.labelText}>{imageLabelMap.get(imageUriThird)}</Text>
                    )}
                    <TouchableOpacity
                      style={styles.resetButtonContainer}
                      onPress={() => {
                        setImageUriThird(null);
                        setImageLabelMap((prev) => {
                          const newMap = new Map(prev);
                          newMap.delete(imageUriThird);
                          return newMap;
                        });
                      }}
                    >
                      <Text style={styles.resetText}>Reset Image</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <ImageButton
                      detectColors={false}
                      setImageUri={(uri) => {
                        setPendingImageUri(uri);
                        setImageUriThird(uri);
                        setLabelModalVisible(true);
                      }}
                    />
                    <Text style={styles.uploadText}>Upload Image</Text>
                  </>
                )}
              </View>
            </View>

            <View style={styles.imageFourthContainer}>
              <View>
                {imageUriFourth ? (
                  <>
                    <View style={{ position: 'relative' }}>
                      <TouchableOpacity onPress={(event) => {
                        setImageES6Map(prevMap => {
                          const newMap = new Map(prevMap);
                          newMap.set(imageUriFourth, []);
                          return newMap;
                        });
                        getClickCoordinate(event, imageUriFourth);
                      }}>
                        <Image
                          source={{ uri: imageUriFourth }}
                          style={styles.imageOne}
                          onLoad={() => handleAddImage(imageUriFourth)}
                        />
                      </TouchableOpacity>
                      {imageES6Map && imageES6Map.has(imageUriFourth) && (() => {
                        const coords = imageES6Map.get(imageUriFourth);
                        const last = coords && coords.length > 0 ? coords[coords.length - 1] : null;
                        if (last && (last.x !== 0 || last.y !== 0)) {
                          const displayWidth = styles.imageOne.width;
                          const displayHeight = styles.imageOne.height;
                          const origWidth = originalImageDimensions.width;
                          const origHeight = originalImageDimensions.height;
                          let scaleX = 1, scaleY = 1;
                          if (origWidth && origHeight) {
                            scaleX = displayWidth / origWidth;
                            scaleY = displayHeight / origHeight;
                          }
                          const left = last.x * scaleX - 15;
                          const top = last.y * scaleY + 30;
                          return (
                            <View
                              style={[
                                styles.highlightCircle,
                                {
                                  top,
                                  left,
                                },
                              ]}
                            />
                          );
                        }
                        return null;
                      })()}
                    </View>

                    {imageLabelMap.has(imageUriFourth) && (
                      <Text style={styles.labelText}>{imageLabelMap.get(imageUriFourth)}</Text>
                    )}
                    <TouchableOpacity
                      style={styles.resetButtonContainer}
                      onPress={() => {
                        setImageUriFourth(null);
                        setImageLabelMap((prev) => {
                          const newMap = new Map(prev);
                          newMap.delete(imageUriFourth);
                          return newMap;
                        });
                      }}
                    >
                      <Text style={styles.resetText}>Reset Image</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <ImageButton
                      detectColors={false}
                      setImageUri={(uri) => {
                        setPendingImageUri(uri);
                        setImageUriFourth(uri);
                        setLabelModalVisible(true);
                      }}
                    />
                    <Text style={styles.uploadText}>Upload Image</Text>
                  </>
                )}
              </View>
            </View>

            <View style={styles.imageFifthContainer}>
              <View>
                {imageUriFifth ? (
                  <>
                    <View style={{ position: 'relative' }}>
                      <TouchableOpacity onPress={(event) => {
                        setImageES6Map(prevMap => {
                          const newMap = new Map(prevMap);
                          newMap.set(imageUriFifth, []);
                          return newMap;
                        });
                        getClickCoordinate(event, imageUriFifth);
                      }}>
                        <Image
                          source={{ uri: imageUriFifth }}
                          style={styles.imageOne}
                          onLoad={() => handleAddImage(imageUriFifth)}
                        />
                      </TouchableOpacity>
                      {imageES6Map && imageES6Map.has(imageUriFifth) && (() => {
                        const coords = imageES6Map.get(imageUriFifth);
                        const last = coords && coords.length > 0 ? coords[coords.length - 1] : null;
                        if (last && (last.x !== 0 || last.y !== 0)) {
                          const displayWidth = styles.imageOne.width;
                          const displayHeight = styles.imageOne.height;
                          const origWidth = originalImageDimensions.width;
                          const origHeight = originalImageDimensions.height;
                          let scaleX = 1, scaleY = 1;
                          if (origWidth && origHeight) {
                            scaleX = displayWidth / origWidth;
                            scaleY = displayHeight / origHeight;
                          }
                          const left = last.x * scaleX - 15;
                          const top = last.y * scaleY + 30;
                          return (
                            <View
                              style={[
                                styles.highlightCircle,
                                {
                                  top,
                                  left,
                                },
                              ]}
                            />
                          );
                        }
                        return null;
                      })()}
                    </View>
                    
                    {imageLabelMap.has(imageUriFifth) && (
                      <Text style={styles.labelText}>{imageLabelMap.get(imageUriFifth)}</Text>
                    )}
                    <TouchableOpacity
                      style={styles.resetButtonContainer}
                      onPress={() => {
                        setImageUriFifth(null);
                        setImageLabelMap((prev) => {
                          const newMap = new Map(prev);
                          newMap.delete(imageUriFifth);
                          return newMap;
                        });
                      }}
                    >
                      <Text style={styles.resetText}>Reset Image</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <ImageButton
                      detectColors={false}
                      setImageUri={(uri) => {
                        setPendingImageUri(uri);
                        setImageUriFifth(uri);
                        setLabelModalVisible(true);
                      }}
                    />
                    <Text style={styles.uploadText}>Upload Image</Text>
                  </>
                )}
              </View>
            </View>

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

            <View style={styles.footer}>
              <TouchableOpacity style={styles.matchIcon} onPress={() => processImageColors()}>
                <Image source={match} style={styles.matchIcon} />
                <Text style={styles.comparetext}>
                  {comparisonProcessing ? 'Building...' : 'Build with AI'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.resultBox}>
              <Text style={styles.resultsText}>RESULT</Text>
              {comparisonData && (
                <View style={styles.comparisonContainer}>
                <Text>
                  <Text style={{ fontWeight: 'bold' }}>Match: </Text>
                  {comparisonData.match ? 'Yes' : 'No'}
                </Text>
                <Text>
                  <Text style={{ fontWeight: 'bold' }}>Reasons: </Text>
                  {comparisonData.reason}
                </Text>
                </View> 
              )}
            </View>

            {/* Color Algorithm Error Message */}
            <Modal
              animationType="fade"
              transparent={true}
              visible={comparisonprocessingAlert}
              onRequestClose={() => setComparisonprocessingAlertMessage('')}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalView}>
                  <TouchableOpacity style={styles.button} onPress={() => setComparisonprocessingAlert(false)}>
                    <Text>{comparisonprocessingAlertMessage}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <TouchableOpacity
              style={styles.SaveButton}
              onPress={() => {
                setFolderModalVisible(true); 
                setSavingOutfit(true);
                }
              }
            >
              <Text style={styles.SaveButtonText}>
                {savingOutfit ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>

            {/* Saving Button Error Message */}
            <Modal
              animationType="fade"
              transparent={true}
              visible={savingOutfitsAlert}
              onRequestClose={() => setImageSavedMessage('')}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalView}>
                  <TouchableOpacity style={styles.button} onPress={() => setSavingOutfitsAlert(false)}>
                    <Text>{imageSavedMessage}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <Modal visible={folderModalVisible} transparent animationType="slide">
              <View style={styles.modalOverlay}>
              <View style={styles.modalView}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Name Your Outfit</Text>

                <TextInput
                  placeholder="e.g. Dinner Outfit"
                  value={outfitName}
                  onChangeText={setOutfitName}
                  style={{
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginBottom: 16,
                    width: '100%',
                  }}
                />

                <TouchableOpacity
                  style={[styles.button, { backgroundColor: '#f1f1f1' }]}
                  onPress={() => {
                    if (!outfitName.trim()) {
                      Alert.alert('Please enter a name for your outfit');
                      return;
                    }

                    console.log('Saving outfit to Outfits folder as:', outfitName);
                    saveComparedImages(outfitName.trim());
                    setFolderModalVisible(false);
                    setOutfitName('');
                  }}
                >
                  <Text>Save to Outfits</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, { marginTop: 10 }]}
                  onPress={() => {
                    setFolderModalVisible(false);
                    setOutfitName('');
                  }}
                >
                  <Text>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
            </Modal>
          </View>
        </ScrollView>
        <NavBar />
       </SafeAreaView> 
    );
};

const styles = StyleSheet.create ({ 
  safeArea: {
      flex: 1,
      backgroundColor: '#fff',
  },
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
  imageUploadWrap: { 
      alignItems: 'center',
      justifyContent: 'center',
  },
  uploadText: {
      marginTop: 10,
      fontSize: 16,
      color: '#555',
  },
  imageOneContainer: {
      alignItems: 'center', 
      minHeight: 200, 
      justifyContent: 'center', 
      marginBottom:-150,
  },
  imageTwoContainer: {
      alignItems: 'center',
      marginTop: 10, 
      minHeight: 200, 
      justifyContent: 'center', 
      marginBottom:-10,
  },
  imageThreeContainer: {
      alignItems: 'center', 
      minHeight: 0, 
      justifyContent: 'center', 
      marginTop:50,
      marginBottom:100,
  },
  imageFourthContainer: {
    alignItems: 'center', 
    minHeight: 0, 
    justifyContent: 'center', 
    marginBottom:35,
    marginTop:-10,
},
  imageFifthContainer: {
    alignItems: 'center', 
    minHeight: 0, 
    justifyContent: 'center', 
    marginBottom:150,
    marginTop:70,
},
resetButtonContainer: {
  marginTop: 10, 
  },
  resetText: {
      color: '#FF0000', 
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
  },
  imageOne: {
      width: 300,
      height: 200,
      resizeMode: 'cover',
      
  },
  imageTwo: {
      width: 300,
      height: 200,
      resizeMode: 'cover', 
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
      borderRadius: 15, 
      backgroundColor: 'rgba(0, 255, 0, 0.5)', 
      borderWidth: 2,
      borderColor: 'green',
      zIndex: 10,
  },
  greenDot: {
      position: 'absolute',
      width: 20,
      height: 20,
      borderRadius: 10, 
      backgroundColor: 'green',
      zIndex: 10, 
  },
  modalOverlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.3)', 
  },
  modalView: {
      width: '80%', 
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
  button: { //This is for buttons inside the label model
      width: '100%', 
      padding: 12,
      borderRadius: 10,
      alignItems: 'center',
      backgroundColor: '#fff', 
      marginVertical: 5,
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
    marginTop:50,
    padding: 10,
    marginBottom: 30,
    borderColor: '#000',
    borderRadius: 8,
    borderWidth: 1,
  },
  comparisonContainer: {
      justifyContent: 'center',
      
  },
  resultsText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    marginBottom: 10,
    fontWeight:'bold',
      
  },
  footer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingHorizontal: 30,
      paddingVertical: 10,
  },
  matchIcon: {
      width: 55,
      height: 55,
      justifyContent: 'center',
      alignItems: 'center',
  },
  comparetext: {
      fontWeight: 'bold',
      marginHorizontal: -15,
      textAlign: 'center', // Ensure text stays centered
      flexWrap: 'nowrap',  // Prevent text from wrapping to a new line
      width: 'auto',       // Allow the text to take only as much space as needed
      alignSelf: 'center', // Center the text within its container
  },
  labelText: {
      fontSize: 18,
      fontWeight: 'bold',
      marginTop: 8,
      backgroundColor: '#e6e6e6',
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 5,
      width:110,
      textAlign: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal:100,
      marginVertical:6,
      
    },
    SaveButton: {
      width: '30%',
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000',
      borderRadius: 5,
      marginHorizontal:140,
      marginVertical:6,
  },
  SaveButtonText: {
      color: '#fff',
      fontSize: 26,
      fontWeight: 'bold',
  },
});
