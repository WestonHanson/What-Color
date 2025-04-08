import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Image, ActivityIndicator, StyleSheet } from "react-native";
import Wardrobe from '../assets/Wardrobe.png'; // Path to folder icon
import * as SecureStore from 'expo-secure-store'; // For secure password and email
import FastImage from 'react-native-fast-image';

const FolderContentsScreen = ({ route }) => {
  const { folderName } = route.params;
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // const [imageDataList, setIamgeDataList] = useState([]);

  const Get_One_image_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-image"
  const Get_All_images_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-all-images"

  useEffect(() => {
    // fetchAllImages();
    fetchOneImage("Outfits");
    // setLoading(false);
  }, [folderName]);

  // Function for getting all images
  const fetchAllImages = async () => {
    console.log("Trying to get all images");
    try {
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      const form_data = {
        'email': userEmail,
        'folder_path': folderName,
      };
      const response = await fetch(Get_All_images_API_URL, {
        method: 'POST',
        'headers': {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form_data)
      });
      const data = await response.json();
      console.log("API Response for all images:", data);

      // Extract filenames from the response
      if (data && data.files) {
        const filenames = data.files
          .filter(file => file.name.endsWith('.jpg') || file.name.endsWith('.jpeg') || file.name.endsWith('.PNG')) // Filter for jpg and jpeg files
          .map(file => file.name);

        console.log("Filename:", filenames);
          
        // Fetch each image data by filename
        const imagePromises = filenames.map(filename => fetchOneImage(filename));
        const imagesData = await Promise.all(imagePromises);

        console.log("imagesData:", imagesData);
        
        console.log("Filename:", filenames);

        setImages(imagesData); // Set all images after fetching them
      } else {
        setError("No files found in the folder.");
      }

    } catch (error) {
      setError("Failed to load image");
      console.log('Error for all images: ', err);
    } finally {
      setLoading(false);
    }
  };

  // This is for getting one image called 'filename'
  const fetchOneImage = async (filename) => {
    console.log("Trying to fetch one image");
    console.log("filename:", filename);
    console.log("Foldername:", folderName);
    try {
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      const form_data = {
        'email': userEmail,
        'folder': folderName,
      };
      const response = await fetch(Get_One_image_API_URL, {
        method: 'POST',
        'headers': {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form_data)
      });
      console.log("Response:", response);
      const data = await response.json();
      console.log("images:", data.images);
      setImages(data.images);
      console.log("images:", images);
      // console.log("API Response:", filename, ":", da);
      // // If imageData exists, return the image with a URI format
      // if (data && data.imageData) {
      //   return {
      //     uri: `data:${data.contentType};base64,${data.imageData}`, // Return image data as URI
      //   };
      // } else {
      //   return null; // Return null if image data is not found
      // }
    } catch (err) {
      console.log("Error fetching image:", err);
      return null; // Return null if there's an error fetching the image
    }finally {
      setLoading(false);
    }
};

  
  return (
    <View style={styles.container}>
     <Text style={styles.title}>

      <Image source={Wardrobe} style={styles.Wardrobe} />{folderName}</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={images}
          keyExtractor={(item, index) => item?.key || item?.filename || index.toString()}
          renderItem={({ item }) => item ? (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: item.url }}
                style={styles.image}
                resizeMode="cover"
                // Add an error handler for broken images
                onError={() => console.log(`Failed to load image: ${item.filename}`)}
              />
              <Text style={styles.imageName}>{item.filename}</Text>
            </View>
          ) : (
            <Text>No image found</Text>
          )}
          // Add some styling props for better display
          numColumns={2}
          // contentContainerStyle={images.length === 0 ? styles.emptyList : null}
          ListEmptyComponent={<Text style={styles.emptyText}>No images in this folder</Text>}
        />
      )}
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
  Wardrobe: {
    width: 20,
    height: 20,
    marginRight:225,
},
});

export default FolderContentsScreen;

