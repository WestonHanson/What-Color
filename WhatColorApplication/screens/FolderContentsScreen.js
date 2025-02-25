import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Image, ActivityIndicator, StyleSheet } from "react-native";
import folderIcon from '../assets/foldericon.png'; // Path to folder icon
import * as SecureStore from 'expo-secure-store'; // For secure password and email

const FolderContentsScreen = ({ route }) => {
  const { folderName } = route.params;
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageData, setImageData] = useState(null);

  const Get_image_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-image"

  useEffect(() => {
    if (folderName === "Pictures") {
      fetchImages();
    }
  }, [folderName]);

  // This is for getting one image called 'filename'
  const fetchImages = async () => {
    try {
      const form_data = {
        'email': "demo@gmail.com",
        'filename': 'photo_1740429253035.jpg',
      };
      const response = await fetch(Get_image_API_URL, {
        method: 'POST',
        'headers': {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form_data)
      });
      const data = await response.json();
      console.log("API Response:", data);
      setImageData(data); 
      if (data && data.imageData) {
        setImageData(data);
      } else {
        setError("No image data found.");
      }
    } catch (err) {
      setError("Failed to load image");
      console.log('Error: ', err);
    } finally {
      setLoading(false); // Set loading to false after the request finishes
    }
    
    // try {
    //     const response = await fetch(Get_image_API_URL);
    //     const data = await response.json();

    //     console.log("API Response:", data);

    //     if (Array.isArray(data)) {
    //         setImages(data); 
    //     } else if (data.images && Array.isArray(data.images)) {
    //         setImages(data.images);
    //     } else {
    //         setError("Invalid response format");
    //     }
    // } catch (err) {
    //     setError("Failed to load images");
    // } finally {
    //     setLoading(false);
    // }
};

  return (
    <View style={styles.container}>
     <Text style={styles.title}><Image source={folderIcon} style={styles.folderIcon} /> {folderName}</Text>

     {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <>
          {imageData ? (
            <Image
              source={{ uri: `data:${imageData.contentType};base64,${imageData.imageData}` }}
              style={styles.image}
            />
          ) : (
            <FlatList
              data={images}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <Image source={{ uri: item }} style={styles.image} />
              )}
            />
          )}
        </>
      )}

      {/* {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={images}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.image} />
          )}
        />
      )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: 200,
    marginBottom: 10,
    borderRadius: 10,
  },
  errorText: {
    color: "red",
    fontSize: 16,
  },
  folderIcon: {
    width: 20,
    height: 20,
    marginRight:225,
},
});

export default FolderContentsScreen;

