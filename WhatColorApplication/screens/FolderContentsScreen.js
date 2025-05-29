import React, { useState, useEffect } from 'react';
import { View, Text, Image, FlatList, StyleSheet, Dimensions, ActivityIndicator, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import Wardrobe from '../assets/Wardrobe.png'; // Path to folder icon
import { useNavigation } from "@react-navigation/native";
import * as SecureStore from 'expo-secure-store'; // For secure password and email

const FolderContentsScreen = ({ route }) => {
  const { folderName } = route.params;
  const navigation = useNavigation();
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [comparisonResult, setComparisonResult] = useState(null);

  // Calculate screen width for grid layout
  const screenWidth = Dimensions.get('window').width;
  const numColumns = 2;
  const tileWidth = screenWidth / numColumns - 65;  // 65 for padding

  const Get_One_image_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-image"
  const Get_History_API_URL = "https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/history";

  useEffect(() => {
    fetchOutfitImages();
  }, []);

  const fetchOutfitImages = async () => {
  try {
    setLoading(true);
    const userEmail = await SecureStore.getItemAsync('mySecretKey1');

    const response = await fetch(Get_One_image_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: userEmail,
        folder: folderName,
      }),
    });

    if (!response.ok) throw new Error('Failed to fetch images');

    const data = await response.json();
    console.log("data:", data);

    if (folderName === "Outfits") {
      const groupedByFolder = {};

      for (const file of data.files || []) {
        const segments = file.key.split('/');
        const folderAboveFile = segments[segments.length - 2];
        const fileName = segments[segments.length - 1];

        if (!groupedByFolder[folderAboveFile]) {
          groupedByFolder[folderAboveFile] = {
            images: [],
            txtUrl: null,
            txtContent: null,
          };
        }

        if (fileName.toLowerCase().endsWith('.txt')) {
          groupedByFolder[folderAboveFile].txtUrl = file.url;
        } else {
          const baseName = fileName.replace(/\.(jpg|jpeg|png|gif)$/i, '');
          const [colorName, colorFamily] = baseName.includes(':') ? baseName.split(':') : [null, null];

          groupedByFolder[folderAboveFile].images.push({
            ...file,
            colorName,
            colorFamily,
          });
        }
      }

      // Fetch .txt file content for each folder
      const groupedImages = await Promise.all(
        Object.entries(groupedByFolder).map(async ([folder, { images, txtUrl }]) => {
          let txtContent = '';
          if (txtUrl) {
            try {
              const res = await fetch(txtUrl);
              const txtRaw = await res.text();
              try {
                txtContent = JSON.parse(txtRaw);
              } catch (e) {
                txtContent = { raw: txtRaw }; // fallback if it's not valid JSON
              }
            } catch (e) {
              console.warn(`Failed to fetch .txt for ${folder}:`, e);
            }
          }

          return {
            folder,
            images,
            description: txtContent,
          };
        })
      );

      setImages(groupedImages);
      console.log("Grouped Images with Descriptions:", groupedImages);

    } else {
      // For non-Outfits
      const parsedImages = (data.files || []).map((img) => {
        const fileName = img.key.split('/').pop();
        const baseName = fileName.replace(/\.(jpg|jpeg|png|gif)$/i, '');
        const [colorName, colorFamily] = baseName.includes(':') ? baseName.split(':') : [null, null];

        return {
          ...img,
          colorName,
          colorFamily,
        };
      });

      setImages(parsedImages);
    }
  } catch (err) {
    console.error('Error fetching images:', err);
    setError(err.message);
    Alert.alert('Error', 'Failed to load images. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const fetchColorAttributes = async () => {
    try {
      const response = await fetch(Get_History_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'demo@gmail.com',
        }),
      });

      if (!response.ok) {
        // throw new Error('Failed to fetch color attributes');
        console.log("Failed to fetch color attributes");
      } 

      const data = await response.json();
      console.log("data:", data);

    } catch (err) {
      console.error('Error fetching color attributes:', err);
    } finally {
      
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleDelete = (key, isOutfitFolder) => {
    const deleteMessage = isOutfitFolder
      ? 'Are you sure you want to delete this entire outfit? This will remove all images in this outfit.'
      : 'Are you sure you want to delete this image? This will remove it from the whole Wardrobe.';

    Alert.alert(
      'Delete',
      deleteMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const userEmail = await SecureStore.getItemAsync('mySecretKey1');
              let filename = null;
              let outfitName = null;
              let folder = null;
              let segments = null;
              let deleteFolder = null;

              console.log("Key:", key);

              if(folderName == "Outfits") {
                filename = '';
                outfitName = key; // "Outfits" or actual outfit name if using nested folders
                folder = folderName;
                deleteFolder = "yes";
              } else {
                segments = key.split('/'); // ["demo@gmail.com", "Outfits", "Shoes.jpg"]
                filename = segments.pop(); // "Shoes.jpg"
                outfitName = segments.pop(); // "Outfits" or actual outfit name if using nested folders
                folder = folderName;
                deleteFolder = "no";
              }

              console.log("Outfit Name: ", outfitName);

              console.log("deleteFolder: ", deleteFolder);
  
              const response = await fetch("https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/delete-image", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: userEmail,
                  folder: folder,
                  delete_folder: deleteFolder,
                  outfit_name: outfitName, // Only need this for outfits folder 
                  filename: filename,
                }),
              });

              const result = await response.json();
              console.log("Delete result:", result);

            // We still need this to delete locally.
            setImages((prevImages) => prevImages.filter((img) => img.key !== key));

            } catch (err) {
              console.error('Error deleting image:', err);
              Alert.alert('Error', 'Failed to delete image. Please try again.');
            } finally {
              navigation.replace("FolderContents", { folderName });
            }
          },
        },
      ]
    );
  };

  const renderImageItem = (item, isOutfitFolder) => (
    <View style={styles.imageContainer}>
      <TouchableOpacity onPress={() => setSelectedImage(item)}>
        <Image
          source={{ uri: item.url }}
          style={[styles.image, { width: tileWidth * 1.3, height: tileWidth * 1.3 }]}
          resizeMode="cover"
        />
      </TouchableOpacity>
  
      <Text style={styles.dateText}>
        {formatDate(item.lastModified)}
      </Text>
  
      {item.colorName && item.colorFamily && (
        <View style={{ maxWidth: tileWidth * 1.4 }}>
          <Text style={styles.dateText}>
            <Text style={styles.NameLabel}>Name: </Text>
            {item.colorName || 'N/A'}
          </Text>
          <Text style={styles.dateText}>
            <Text style={styles.FamilyLabel}>Family: </Text>
            {item.colorFamily || 'N/A'}
          </Text>
        </View>
      )}

  
      {/* Delete Button */}
      {!isOutfitFolder && (
        <TouchableOpacity
          onPress={() => handleDelete(item.key, false)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      )}
    </View>

  );


  {/* Render Outfits new code */}
  const renderOutfitItem = (item) => (
    <View style={styles.imageContainer}>
      <TouchableOpacity onPress={() => setSelectedImage(item)}>
        <Image
          source={{ uri: item.images[0].url }} // Display the first image as the preview of the outfit
          style={[styles.image, { width: tileWidth * 1.3, height: tileWidth * 1.3 }]}
          resizeMode="cover"
        />
      </TouchableOpacity>
  
      <Text style={styles.dateText}>
        {formatDate(item.images[0].lastModified)}
      </Text>
  
      {item.images[0].colorName && item.images[0].colorFamily && (
        <Text style={styles.dateText}>
          <Text style={styles.NameLabel}>Name: </Text>{item.images[0].colorName} |{' '}
          <Text style={styles.NameLabel}>Family: </Text>{item.images[0].colorFamily}
        </Text>
      )}
  
      {/* Delete Button for entire outfit */}
      <TouchableOpacity
        onPress={() => handleDelete(item.images[0], true)} // Pass the outfit name (folder) to delete
        style={styles.deleteButton}
      >
        <Text style={styles.deleteButtonText}>Delete Outfit</Text>
      </TouchableOpacity>
    </View>
  );


  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.loadingText}>Loading your outfits...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Something went wrong!</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchOutfitImages}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (images.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.noImagesText}>No {folderName.toLowerCase()} found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}><Image source={Wardrobe} style={styles.Wardrobe} /> My {folderName} </Text>
      {folderName === "Outfits" ? (
        // FlatList if user is in Outfits folder (Adds outfit name before outfits)
        <FlatList
          data={images}
          keyExtractor={(item) => item.folder}
          renderItem={({ item }) => (
            <View style={styles.groupContainer}>
              <Text style={styles.groupHeader}>{item.folder}</Text>
              <Text style={styles.horizontalScrollHint}>⇠ Swipe to see more ⇢</Text>

              <FlatList
                data={item.images}
                keyExtractor={(img) => img.key}
                renderItem={({ item }) => renderImageItem(item, true)}
                horizontal
                showsHorizontalScrollIndicator={false}
              />

              

              {item.description && (
                <View style={styles.descriptionBox}>
                  <Text style={styles.descriptionLabel}>Match:</Text>
                  <Text style={styles.descriptionText}>
                    {item.description.match ? 'Yes' : 'No' || "N/A"}
                  </Text>
                  <Text style={styles.descriptionLabel}>Reason:</Text>
                  <Text style={styles.descriptionText}>
                    {item.description.reason || "No explanation provided."}
                  </Text>
                </View>
              )}
              
              <TouchableOpacity
                onPress={() => handleDelete(item.folder, true)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        // FlatList if user is not in Outfits folder
        <FlatList
          data={images}
          renderItem={({ item }) => renderImageItem(item, false)}
          keyExtractor={(item) => item.key}
          numColumns={numColumns}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={11}
          onRefresh={fetchOutfitImages}
          refreshing={loading}
        />
      )}

      {selectedImage && (
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={() => {setSelectedImage(null); console.log("Selected iamge url:", selectedImage.url)}}
            activeOpacity={0.9}
          >
            <Image
              source={{ uri: selectedImage.url }}
              style={styles.modalImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 16,
    color: '#333',
  },
  list: {
    padding: 8,
  },
  imageContainer: {
    margin: 8,
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  groupContainer: {
    marginBottom: 20,
  },
  groupHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
    marginBottom: 8,
    color: '#333',
  },
  image: {
    borderRadius: 8,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
    padding: 8,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 16,
  },
  noImagesText: {
    fontSize: 16,
    color: '#666',
  },
  retryButton: {
    backgroundColor: '#0066CC',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  modalContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 1000,
  },
  modalBackground: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: '90%',
    height: '70%',
    borderRadius: 12,
  },
  Wardrobe: {
    width: 20,
    height: 20,
    marginRight:225,
  },
  NameLabel: {
    width: 20,
    height: 20,
    color: "#000",
    fontWeight:"bold",
  },
  FamilyLabel: {
    width: 20,
    height: 20,
    color: "#000",
    fontWeight:"bold",
    marginBottom: 50,
  },
  descriptionBox: {
    backgroundColor: '#D3D3D3',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  descriptionText: {
    fontSize: 14,
    color: '#444',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 8,
    fontStyle: 'italic',
  },
  deleteButton: {
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  descriptionLabel: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#000',
    lineHeight: 18,
    marginBottom: 8,
    
  },
  horizontalScrollHint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#000',
    marginTop: 4,
    marginBottom: 4,
    fontWeight: 'bold',
  },
});

export default FolderContentsScreen;

