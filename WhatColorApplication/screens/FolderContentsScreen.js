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
  const [imageDataList, setIamgeDataList] = useState([]);

  const Get_One_image_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-image"
  const Get_All_images_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-all-images"

  useEffect(() => {
    if (folderName === "Pictures") {
      fetchAllImages();
      fetchOneImage();
      // setLoading(false);
    }
  }, [folderName]);

  // Function for getting all images
  const fetchAllImages = async () => {
    try {
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      const form_data = {
        'email': userEmail,
        'folder_path': 'pictures/',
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
          .filter(file => file.name.endsWith('.jpg') || file.name.endsWith('.jpeg')) // Filter for jpg and jpeg files
          .map(file => file.name);
          
        // Fetch each image data by filename
        const imagePromises = filenames.map(filename => fetchOneImage(filename));
        const imagesData = await Promise.all(imagePromises);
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
    try {
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      const form_data = {
        'email': userEmail,
        'filename': filename,
      };
      const response = await fetch(Get_One_image_API_URL, {
        method: 'POST',
        'headers': {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form_data)
      });
      const data = await response.json();
      console.log("API Response:", data);
      // If imageData exists, return the image with a URI format
      if (data && data.imageData) {
        return {
          uri: `data:${data.contentType};base64,${data.imageData}`, // Return image data as URI
        };
      } else {
        return null; // Return null if image data is not found
      }
    } catch (err) {
      console.log("Error fetching image:", err);
      return null; // Return null if there's an error fetching the image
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
          <FlatList
            data={images}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => item ? (
              <Image source={{ uri: item.uri }} style={styles.image} />
            ) : (
              <Text>No image found</Text>
            )}
          />
        )}

     {/* {loading ? (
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
      )} */}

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

