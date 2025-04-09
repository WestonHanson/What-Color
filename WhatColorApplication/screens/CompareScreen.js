import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal,result,ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  
import ImageButton from '../image-upload-button';
import logo from '../assets/wclogo.png'; 
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import * as FileSystem from 'expo-file-system';

import match from '../assets/match.jpg'; // Path to match icon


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
    const [comparisonData, setComparisonData] = useState('');

    const [labelModalVisible, setLabelModalVisible] = useState(false);
    const [pendingImageUri, setPendingImageUri] = useState(null);
    const [imageLabelMap, setImageLabelMap] = useState(new Map());
    const [typedLabel, setTypedLabel] = useState('');
    const [isButtonDisabled, setIsButtonDisabled] = useState(false); // Track state for sign up button
    const [folderModalVisible, setFolderModalVisible] = useState(false);
    const [folders, setFolders] = useState([]);

    // const API_URL = "https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/compare";
    const API_URL = "https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/color-algorithm";

    useEffect(() => {
        setCoordinates([]);
        setImageUriFirst(null);
        setImageUriSecond(null);
        setImageUriThird(null);
        setImageUriFourth(null);
        setImageUriFifth(null);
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
       
        if (!imageUriFirst && !imageUriFifth) {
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
            uri: imageUriFirst,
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

    // Function to save all compared images to the backend
    const saveComparedImages = async () => {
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
        // Prepare the payload
        const payload = {
          email: userEmail,
          filename: filename,
          body: generatedList,
          folder: "Outfits",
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
          setIsButtonDisabled(false);
        } else {
            console.log(`Upload failed: ${responseData.message || responseData.error}`);
            setImageSavedMessage('Image did not save. Please try again or use a differnt image!');
            setIsButtonDisabled(false);
        }
      } catch (error) {
        setImageSavedMessage('Image did not save. Did you click on the image?');
        setIsButtonDisabled(false);
        console.error('Upload error:', error);
        console.log(`Error: ${error.message}`);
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

    const getAllImages = () => {
        console.log('Map: ', Array.from(imageES6Map.entries()));
        return(Array.from(imageES6Map.entries()));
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

    return (
        
      <ScrollView style={{ backgroundColor: '#fff' }}>

<Modal visible={labelModalVisible} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.modalView}>
      <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Enter a Label</Text>
      <TextInput
  placeholder="Type label (e.g., Pants, Shirt)"
  value={typedLabel}
  onChangeText={setTypedLabel}
  autoFocus={true} // forces keyboard focus (I added this becasue my keyboard wasn't working if it works on your guys laptop without this then we can take it out.)
  style={{
    borderWidth: 1,
    borderColor: '#ccc',
    width: '100%',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,

  }}
/>

{/* This is for buttons inside the label model */}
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
{/* This is for buttons inside the label model */}

        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
                <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                <Image source={logo} style={styles.logo} />
                </TouchableOpacity>
                <View style={styles.logoLine}></View>
            </View>
          </View>
                  
          
          

          {/* Main Content */}
          <View>

                {/* Buttons Row */}

                <View style={styles.uploadContainer}>
                    <View style={styles.imageOneContainer}>
                    {imageUriFirst ? (
  <>
    <TouchableOpacity onPress={(event) => getClickCoordinate(event, imageUriFirst)}>
      <Image
        source={{ uri: imageUriFirst }}
        style={styles.imageOne}
        onLoad={() => handleAddImage(imageUriFirst)}
      />
    </TouchableOpacity>

    {/*  Display the label below the first/top image */}
    {imageLabelMap.has(imageUriFirst) && (
      <Text style={styles.labelText}>{imageLabelMap.get(imageUriFirst)}</Text>
    )}

    <TouchableOpacity
      style={styles.resetButtonContainer}
      onPress={() => {
        setImageUriFirst(null);
        setImageLabelMap(prev => {
          const newMap = new Map(prev);
          newMap.delete(imageUriFirst); // This removes the label with the pic.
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
                {/* First Container */}

{/* Second Container */}
                    <View style={styles.imageTwoContainer}>
                        <View>
                        {imageUriSecond ? (
  <>
    <TouchableOpacity onPress={(event) => getClickCoordinate(event, imageUriSecond)}>
      <Image
        source={{ uri: imageUriSecond }}
        style={styles.imageOne}
        onLoad={() => handleAddImage(imageUriSecond)}
      />
    </TouchableOpacity>

    {/* Display label below the Second image */}
    {imageLabelMap.has(imageUriSecond) && (
      <Text style={styles.labelText}>{imageLabelMap.get(imageUriSecond)}</Text>
    )}

    <TouchableOpacity
      style={styles.resetButtonContainer}
      onPress={() => {
        setImageUriSecond(null);
        setImageLabelMap(prev => {
          const newMap = new Map(prev);
          newMap.delete(imageUriSecond); // This removes the label with the pic.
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
                    {/* Second Container */}
{/* Third Container */}
                    <View style={styles.imageThreeContainer}>
                        <View>
                            {imageUriThird ? (
                                <>
    <TouchableOpacity onPress={(event) => getClickCoordinate(event, imageUriThird)}>
      <Image
        source={{ uri: imageUriThird }}
        style={styles.imageOne}
        onLoad={() => handleAddImage(imageUriThird)}
      />
    </TouchableOpacity>

    {/*  Displays the label under the last image */}
    {imageLabelMap.has(imageUriThird) && (
      <Text style={styles.labelText}>{imageLabelMap.get(imageUriThird)}</Text>
    )}

    <TouchableOpacity
      style={styles.resetButtonContainer}
      onPress={() => {
        setImageUriThird(null);
        setImageLabelMap(prev => {
          const newMap = new Map(prev);
          newMap.delete(imageUriThird); // This removes the label with the pic. 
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

                </View>
                {/* Third Container */}

{/* Fourth Container */}

                <View style={styles.imageFourthContainer}>
                        <View>
                        {imageUriFourth ? (
  <>
    <TouchableOpacity onPress={(event) => getClickCoordinate(event, imageUriFourth)}>
      <Image
        source={{ uri: imageUriFourth }}
        style={styles.imageOne}
        onLoad={() => handleAddImage(imageUriFourth)}
      />
    </TouchableOpacity>

    {/* Display label below the Second image */}
    {imageLabelMap.has(imageUriFourth) && (
      <Text style={styles.labelText}>{imageLabelMap.get(imageUriFourth)}</Text>
    )}

    <TouchableOpacity
      style={styles.resetButtonContainer}
      onPress={() => {
        setImageUriFourth(null);
        setImageLabelMap(prev => {
          const newMap = new Map(prev);
          newMap.delete(imageUriFourth); // This removes the label with the pic.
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

                    {/* Fourth Container */}

{/* Fifth Container */}

<View style={styles.imageFifthContainer}>
                        <View>
                        {imageUriFifth ? (
  <>
    <TouchableOpacity onPress={(event) => getClickCoordinate(event, imageUriFifth)}>
      <Image
        source={{ uri: imageUriFifth }}
        style={styles.imageOne}
        onLoad={() => handleAddImage(imageUriFifth)}
      />
    </TouchableOpacity>

    {/* Display label below the Second image */}
    {imageLabelMap.has(imageUriFifth) && (
      <Text style={styles.labelText}>{imageLabelMap.get(imageUriFifth)}</Text>
    )}

    <TouchableOpacity
      style={styles.resetButtonContainer}
      onPress={() => {
        setImageUriFifth(null);
        setImageLabelMap(prev => {
          const newMap = new Map(prev);
          newMap.delete(imageUriFifth); // This removes the label with the pic.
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

                    {/* Fifth Container */}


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
              <View style={styles.footer}>
                <TouchableOpacity style={styles.matchIcon} onPress={() => processImageColors()}>
                    <Image source={match} style={styles.matchIcon} />
                    <Text style={styles.comparetext}>Build</Text>
                </TouchableOpacity>

            </View>
   
                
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
{/* Results Box */}


{/* Save Button */}  

<TouchableOpacity
  style={styles.SaveButton}
  onPress={() => setFolderModalVisible(true)}
>
  <Text style={styles.SaveButtonText}>Save</Text>
</TouchableOpacity>
{/* Save Button */}  

          {/* Modal for saving to a folder*/}  
          <Modal visible={folderModalVisible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalView}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Save to Outfits Folder</Text>

                <ScrollView style={{ maxHeight: 250, width: '100%' }}>
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#eee' }]}
                    onPress={() => {
                      console.log('Selected Outfits folder');
                      saveComparedImages();
                      setFolderModalVisible(false);
                    }}
                  >
                    <Text>Outfits</Text>
                  </TouchableOpacity>
                  {/* {Array.isArray(folders) && folders.length > 0 ? (
                    folders.map((folder, index) => (
                      <TouchableOpacity
                        key={folder.id || index}
                        style={[styles.button, { backgroundColor: '#eee' }]}
                        onPress={() => {
                          console.log('Selected folder:', folder.name);
                          setFolderModalVisible(false);
                        }}
                      >
                        <Text>{folder.name}</Text>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <Text style={{ textAlign: 'center', padding: 10 }}>No folders found.</Text>
                  )} */}
                </ScrollView>

      <TouchableOpacity
        style={[styles.button, { marginTop: 10 }]}
        onPress={() => setFolderModalVisible(false)}
      >
        <Text>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
{/* Modal for saving to a folder*/}  


        
        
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
    },
    imageTwoContainer: {
        alignItems: 'center',
        marginTop: 10, 
        minHeight: 200, 
        justifyContent: 'center', 
        marginBottom:10,
    },
    imageThreeContainer: {
        alignItems: 'center', 
        minHeight: 0, 
        justifyContent: 'center', 
        marginTop:50,
        marginBottom:10,
    },
    imageFourthContainer: {
      alignItems: 'center', 
      minHeight: 0, 
      justifyContent: 'center', 
      marginBottom:50,
      marginTop:-45,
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)', 
        borderWidth: 2,
        borderColor: 'green',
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
    },
    comparisonContainer: {
        justifyContent: 'center',
        alignItems: 'stretch', 
        flexWrap: 'wrap', 
    },
    resultsText: {
        fontSize: 16,
        color: '#000',
        textAlign: 'center',
        marginBottom: 25,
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
        marginHorizontal:-8,
        
    },
    labelText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 8,
        backgroundColor: '#e6e6e6',
        paddingHorizontal: 26,
        paddingVertical: 4,
        borderRadius: 5,
        width:100,
        textAlign: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        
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
