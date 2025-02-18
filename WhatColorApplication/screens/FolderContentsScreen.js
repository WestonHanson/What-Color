import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Image, ActivityIndicator, StyleSheet } from "react-native";
import folderIcon from '../assets/foldericon.png'; // Path to folder icon

const FolderContentsScreen = ({ route }) => {
  const { folderName } = route.params;
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (folderName === "Pictures") {
      fetchImages();
    }
  }, [folderName]);

  const fetchImages = async () => {
    try {
        const response = await fetch("https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-image");
        const data = await response.json();

        console.log("API Response:", data);

        if (Array.isArray(data)) {
            setImages(data); 
        } else if (data.images && Array.isArray(data.images)) {
            setImages(data.images); 
        } else {
            setError("Invalid response format");
        }
    } catch (err) {
        setError("Failed to load images");
    } finally {
        setLoading(false);
    }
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
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.image} />
          )}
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
  folderIcon: {
    width: 20,
    height: 20,
    marginRight:225,
},
});

export default FolderContentsScreen;

