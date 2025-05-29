import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';


import CustomHeader from './CustomHeader';
import NavBar from './NavBar';

const DETECT_API      = 'https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/detect';
const COLOR_ALGO_API  = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/color-algorithm';
const SAVE_OUTFIT_API = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/upload';
const GET_FOLDERS_API = 'https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/get-folders';

export default function BuildOutfitPage() {
  const navigation = useNavigation();
  const isFocused  = useIsFocused();

  // start with one slot ready to be tapped
  const [images, setImages] = useState([
    { uri: null, label: '', coords: [], imageSize: null }
  ]);

  // modals & inputs
  const [labelModalVisible, setLabelModalVisible]   = useState(false);
  const [pendingIndex, setPendingIndex]             = useState(null);
  const [typedLabel, setTypedLabel]                 = useState('');
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [outfitName, setOutfitName]                 = useState('');
  const [folders, setFolders]                       = useState([]);
  const [cameraSelectionVisible, setCameraSelectionVisible] = useState(false);

  // processing states
  const [isBuilding, setIsBuilding]     = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [isSaving, setIsSaving]         = useState(false);
  const [saveMessage, setSaveMessage]   = useState('');
  const [imageSavedSuccess, setImageSavedSuccess] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);

  // reset on focus
  useEffect(() => {
    if (isFocused) {
      setImages([{ uri: null, label: '', coords: [], imageSize: null }]);
      setComparisonData(null);
      setOutfitName('');
    }
  }, [isFocused]);

  // add another empty slot
  const addEmptySlot = () => {
    setImages(imgs => [
      ...imgs,
      { uri: null, label: '', coords: [], imageSize: null }
    ]);
  };

  // pickImageCameraRoll for SDK 52
  const pickImageCameraRoll = async idx => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled) {
      return;
    }
    const uri = result.assets[0]?.uri;
    if (!uri) {
      Alert.alert('Couldn’t get image URI');
      return;
    }
    // Get image size and store it in the slot
    Image.getSize(uri, (width, height) => {
      setImages(imgs => {
        const copy = [...imgs];
        copy[idx] = { ...copy[idx], uri, imageSize: { width, height } };
        return copy;
      });
    }, () => {
      // fallback if getSize fails
      setImages(imgs => {
        const copy = [...imgs];
        copy[idx] = { ...copy[idx], uri, imageSize: { width: 300, height: 300 } };
        return copy;
      });
    });
    setPendingIndex(idx);
    setTypedLabel('');
    setLabelModalVisible(true);
  };

  const openCamera = async idx => {
    // Request camera permissions if not already granted
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission is required to take a photo.');
      return;
    }
    // Launch the camera
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled) {
      return;
    }
    const uri = result.assets[0]?.uri;
    if (!uri) {
      Alert.alert('Couldn’t get image URI');
      return;
    }
    // Get image size and store it in the slot
    Image.getSize(uri, (width, height) => {
      setImages(imgs => {
        const copy = [...imgs];
        copy[idx] = { ...copy[idx], uri, imageSize: { width, height } };
        return copy;
      });
    }, () => {
      setImages(imgs => {
        const copy = [...imgs];
        copy[idx] = { ...copy[idx], uri, imageSize: { width: 300, height: 300 } };
        return copy;
      });
    });
    setPendingIndex(idx);
    setTypedLabel('');
    setLabelModalVisible(true);
    setCameraSelectionVisible(false); // Close camera selection modal
  };

  // confirm label
  const confirmLabel = () => {
    if (!typedLabel.trim()) {
      Alert.alert('Label required');
      return;
    }
    setImages(imgs => {
      const copy = [...imgs];
      copy[pendingIndex].label = typedLabel.trim();
      return copy;
    });
    setLabelModalVisible(false);
  };

  // clear image and slot
  const removeSlot = idx => {
    setImages(imgs => {
      // remove the idx-th slot
      const filtered = imgs.filter((_, i) => i !== idx);
      // if they deleted the last slot, leave one empty slot behind
      return filtered.length > 0
        ? filtered
        : [{ uri: null, label: '', coords: [], imageSize: null }];
    });
  };


  // record tap coords
  const onSlotPress = (idx, e) => {
    const { locationX, locationY } = e.nativeEvent;

    // Get the image URI for this slot
    const imageUri = images[idx]?.uri;
    if (!imageUri) return;

    // Get the actual image dimensions before scaling
    Image.getSize(
      imageUri,
      (width, height) => {
        // Use the displayed width/height from slotSize
        const displayedWidth = slotSize;
        const displayedHeight = slotSize;

        // Calculate scaling and offsets
        const scaleX = displayedWidth / width;
        const scaleY = displayedHeight / height;
        const scale = Math.min(scaleX, scaleY);

        const renderedWidth = width * scale;
        const renderedHeight = height * scale;

        const offsetX = (displayedWidth - renderedWidth) / 2;
        const offsetY = (displayedHeight - renderedHeight) / 2;

        const clickXOnRendered = locationX - offsetX;
        const clickYOnRendered = locationY - offsetY;

        if (
          clickXOnRendered < 0 ||
          clickXOnRendered > renderedWidth ||
          clickYOnRendered < 0 ||
          clickYOnRendered > renderedHeight
        ) {
          console.warn("Click was outside the rendered image bounds (in padding).");
          return;
        }

        const finalX = clickXOnRendered / scale;
        const finalY = clickYOnRendered / scale;

        const clampedX = Math.max(0, Math.min(width - 1, finalX));
        const clampedY = Math.max(0, Math.min(height - 1, finalY));

        const apiCoordinates = {
          x: Math.round(clampedX),
          y: Math.round(clampedY),
        };

        setImages(imgs => {
          const copy = [...imgs];
          copy[idx].coords = [apiCoordinates];
          return copy;
        });
      },
      (error) => {
        console.error("Could not get image size:", error);
      }
    );
  };

  // build with AI
  const processColors = async () => {
    setIsBuilding(true);
    try {
      const allHex = [];
      const email = await SecureStore.getItemAsync('mySecretKey1');

      console.log("images:", images);
      console.log("coordinates:", images.map(s => s.coords));

      for (let slot of images.filter(s => s.uri && s.coords.length)) {
        const fd = new FormData();
        fd.append('image-1', {
          uri: slot.uri,
          name: 'photo.jpg',
          type: 'image/jpeg',
        });
        fd.append('user_email', email);
        fd.append('coordinates', JSON.stringify({ 'image-1': slot.coords }));

        const resp = await fetch(DETECT_API, {
          method: 'POST',
          headers: { 'Content-Type': 'multipart/form-data' },
          body: fd,
        });
        const json = await resp.json();
        json.results.images[0].detections.forEach(d => allHex.push(d.hex));
      }

      const algoResp = await fetch(COLOR_ALGO_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hex: allHex }),
      });
      const algoJson = await algoResp.json();
      setComparisonData(algoJson);

    } catch {
      Alert.alert('Error building outfit');
    } finally {
      setIsBuilding(false);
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
  // load folders
  const loadFolders = async () => {
    try {
      const email = await SecureStore.getItemAsync('mySecretKey1');
      const res = await fetch(GET_FOLDERS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const body = await res.json();
      const list = JSON.parse(body.body).folders || [];
      setFolders(list.filter(f => f !== 'Outfits'));
    } catch {
      setFolders(['Pictures','Favorites']);
    }
  };

  // save outfit
  const saveOutfit = async folder => {
    setIsSaving(true);
    try {
      const email = await SecureStore.getItemAsync('mySecretKey1');
      const timestamp = Date.now();
      const filename = `outfit_${timestamp}.jpg`;
      const list = {};

      for (let slot of images.filter(s => s.uri && s.label)) {
        const b64 = await FileSystem.readAsStringAsync(slot.uri, { encoding: 'base64' });
        list[slot.label] = b64;
      }

      const payload = {
        email,
        filename,
        list,
        folder,
        outfit_name: outfitName,
        comparison_results: comparisonData,
      };

      const resp = await fetch(SAVE_OUTFIT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: JSON.stringify(payload),
      });
      const json = await resp.json();
      setSaveMessage(resp.ok ? 'Saved In Outfits Folder!' : json.message || 'Save failed');
      setImageSavedSuccess(resp.ok ? true : false);

    } catch {
      setSaveMessage('Error saving outfit');
      setImageSavedSuccess(false);
    } finally {
      setIsSaving(false);
      setAlertVisible(true);
    }
  };

  // layout math
  const screenW = Dimensions.get('window').width - 32;
  const slotSize = (screenW - 4) / 1.25;

  return (
    <SafeAreaView style={styles.safe}>
      <CustomHeader title="Build Outfit" showMenuIcon showHelp helpScreen="Build Outfit Guide" />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* IMAGE GRID */}
        <View style={styles.grid}>
          {images.map((slot, idx) => (
            <View key={idx} style={[styles.slot, { width: slotSize }]}>
              <View style={styles.imageContainer}>
                <TouchableOpacity
                  style={[styles.imageWrapper, { width: slotSize, height: slotSize }]}
                  activeOpacity={0.8}
                  onPress={slot.uri ? e => onSlotPress(idx, e) : () => setCameraSelectionVisible(idx)}
                >
                  {slot.uri ? (
                    <>
                      <Image source={{ uri: slot.uri }} style={styles.image} />
                      {/* Green dot for coordinate */}
                      {slot.coords && slot.coords.length > 0 && slot.imageSize && (() => {
                        const { x, y } = slot.coords[0];
                        const { width: imgW, height: imgH } = slot.imageSize;

                        const scale = Math.min(slotSize / imgW, slotSize / imgH);
                        const renderedWidth = imgW * scale;
                        const renderedHeight = imgH * scale;

                        const offsetX = (slotSize - renderedWidth) / 2;
                        const offsetY = (slotSize - renderedHeight) / 2;

                        const dotLeft = x * scale + offsetX - 10;
                        const dotTop = y * scale + offsetY - 10;

                        return (
                          <View
                            style={[
                              styles.greenDot,
                              {
                                position: 'absolute',
                                left: dotLeft,
                                top: dotTop,
                              },
                            ]}
                          />
                        );
                      })()}
                    </>
                  ) : (
                    <View style={styles.placeholder}>
                      <Text style={styles.plus}>＋</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {/* DELETE: always show */}
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => removeSlot(idx)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash" size={20} color="#a00" />
                </TouchableOpacity>

                {/* REPLACE: only if there’s an image */}
                {slot.uri && (
                  <TouchableOpacity
                    style={styles.retakeBtn}
                    onPress={() => setCameraSelectionVisible(idx)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="reload" size={20} color="#333" />
                  </TouchableOpacity>
                )}
              </View>
              {slot.label && <Text style={styles.slotLabel}>{slot.label}</Text>}
            </View>
          ))}

          {/* Add button */}
          <TouchableOpacity
            style={[styles.slot, styles.addSlot, { width: slotSize, height: slotSize - 50 }]}
            onPress={() => setCameraSelectionVisible(images.length)}
          >
            <Text style={styles.plus}>＋ Add Photo</Text>
          </TouchableOpacity>
        </View>

        {/* CAMERA SELECTION MODAL */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={cameraSelectionVisible !== false}
          onRequestClose={() => setCameraSelectionVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>Choose Image Source</Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  openCamera(cameraSelectionVisible);
                }}
              >
                <Text>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  pickImageCameraRoll(cameraSelectionVisible);
                  setCameraSelectionVisible(false);
                }}
              >
                <Text>Choose from Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { marginTop: 10, backgroundColor: '#eee' }]}
                onPress={() => setCameraSelectionVisible(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* BUILD BUTTON */}
        <TouchableOpacity
          style={[styles.buildBtn, isBuilding && styles.disabledBtn]}
          onPress={processColors}
          disabled={isBuilding}
        >
          {isBuilding
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buildText}>Build with AI</Text>}
        </TouchableOpacity>

        {/* RESULT */}
        {comparisonData && (
          <>
            <View style={styles.resultBox}>
              <Text style={styles.resultTitle}>RESULT</Text>
              <Text><Text style={styles.bold}>Match:</Text> {comparisonData.match ? 'Yes' : 'No'}</Text>
              <Text><Text style={styles.bold}>Reasons:</Text> {comparisonData.reason}</Text>
            </View>
            {/* SAVE BUTTON */}
            <TouchableOpacity
              style={[styles.saveBtn, isSaving && styles.disabledBtn]}
              onPress={async () => {
                await loadFolders();
                setFolderModalVisible(true);
              }}
              disabled={isSaving}
            >
              {isSaving
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.saveText}>Save Outfit</Text>}
            </TouchableOpacity>
          </>
        )}
        
      </ScrollView>

      {/* LABEL MODAL */}
      <Modal transparent visible={labelModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Enter Label</Text>
            {/* preview */}
            {pendingIndex !== null && images[pendingIndex]?.uri && (
              <Image
                source={{ uri: images[pendingIndex].uri }}
                style={{ width: 120, height: 120, borderRadius: 8, marginBottom: 12 }}
              />
            )}
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Shirt"
              value={typedLabel}
              onChangeText={setTypedLabel}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtn} onPress={confirmLabel}>
                <Text style={styles.modalBtnText}>OK</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#eee' }]}
                onPress={() => setLabelModalVisible(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* FOLDER/OUTFIT MODAL */}
      <Modal transparent visible={folderModalVisible} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Name Your Outfit</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Dinner Outfit"
              value={outfitName}
              onChangeText={setOutfitName}
            />
            <TouchableOpacity
              style={[styles.modalBtn, { width: '100%' }]}
              onPress={() => {
                setFolderModalVisible(false);
                saveOutfit('Outfits');
              }}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, { marginTop: 8, width: 120, backgroundColor: '#eee' }]}
              onPress={() => setFolderModalVisible(false)}
            >
              <Text>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ERROR MODAL */}
      <Modal
        transparent
        visible={alertVisible}
        animationType="fade"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.errorOverlay}>
          <View style={styles.errorContainer}>
            {imageSavedSuccess ? (
              <>
                <Ionicons name="checkmark-circle-outline" size={48} color="#4CAF50" />
                <Text style={styles.errorMessage}>{saveMessage}</Text>
              </>
              ) : (
                <>
                <Ionicons name="alert-circle-outline" size={48} color="#D32F2F" />
                <Text style={styles.errorTitle}>Oops!</Text>
                <Text style={styles.errorMessage}>{saveMessage}</Text>
                </>
              )
            }
            
            <TouchableOpacity
              style={styles.errorButton}
              onPress={() => setAlertVisible(false)}
            >
              <Text style={styles.errorButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <NavBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  scroll: { 
    paddingBottom: 24 
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent:'center',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  slot: { 
    margin: 8, 
    alignItems: 'center' 
  },
  /* wrap image & icons */
  imageContainer: {
    position: 'relative',
    width: '100%',
    //height: '100%',
  },
  imageWrapper: { 
    borderWidth: 2, borderColor: '#e0e0e0',
    borderRadius: 8, overflow: 'hidden',
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#f9f9f9', 
    paddingBottom: 4, // for text below
  },
  image: {
    width: '100%', 
    height: '100%', 
    resizeMode: 'contain' 
  },
  /* reload in top-left */
  retakeBtn: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 12,
    padding: 4,
  },
  /* trash in top-right */
  deleteBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 12,
    padding: 4,
  },
  placeholder: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  plus: { 
    fontSize: 24, 
    color: '#888', 
    textAlign: 'center' 
  },
  slotLabel: { 
    marginTop: 6, 
    fontSize: 14, 
    fontWeight: '500' 
  },
  addSlot: {
    borderStyle: 'dashed',
    justifyContent: 'center'
  },
  buildBtn:    {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#0072B2',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buildText: {
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  resultBox: {
    marginHorizontal:16,
    padding: 12,
    backgroundColor:'#f1f1f1',
    borderRadius: 8,
  },
  resultTitle: { 
    fontSize: 16,
    fontWeight: '700', 
    marginBottom: 4 
  },
  bold: { 
    fontWeight: '600' 
  },
  saveBtn: {
    marginHorizontal: 16,
    backgroundColor: '#009E73',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  disabledBtn: { 
    opacity: 0.6 
  },
  modalOverlay:{ 
    flex:1, backgroundColor:'rgba(0,0,0,0.4)',
    justifyContent:'center', alignItems:'center' 
  },
  modalBox:    {
    width: '85%',
    backgroundColor:'#fff',
    borderRadius:12,
    padding:20,
    alignItems:'center',
  },
  modalTitle: { 
    fontSize:18, 
    fontWeight:'700', 
    marginBottom:12 
  },
  modalInput: {
    width: '100%',
    borderWidth:1,
    borderColor:'#ccc',
    borderRadius:8,
    paddingHorizontal:12,
    paddingVertical:8,
    marginBottom:16,
  },
  modalBtns:   { 
    flexDirection:'row', 
    justifyContent:'center', 
    width:'100%' 
  },
  modalBtn:    {
    minWidth:80,
    marginHorizontal:4,
    padding:12,
    borderRadius:8,
    backgroundColor:'#009E73',
    alignItems:'center',
  },
  modalBtnText:{ 
    fontWeight:'600', 
    color:'#fff' 
  },
  button: {
    width: '100%', 
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#f1f1f1', // Light gray background for buttons
    marginVertical: 5,
  },
  folderList: { 
    width:'100%', 
    maxHeight:150, 
    marginBottom:16 
  },
  folderItem:{
    paddingVertical:12,
    paddingHorizontal:16,
    backgroundColor:'#f9f9f9',
    borderRadius:8,
    marginBottom:8,
    width:'100%',
  },
  modalText: {
    fontSize:16, 
    textAlign:'center' 
  },
   errorOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    elevation: 6,              // Android shadow
    shadowColor: '#000',       // iOS shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    color: '#D55E00',
  },
  errorMessage: {
    marginTop: 8,
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
    lineHeight: 22,
  },
  errorButton: {
    marginTop: 20,
    backgroundColor: '#D55E00',
    borderRadius: 8,
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  greenDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,255,0,0.7)',
    borderWidth: 2,
    borderColor: 'green',
    zIndex: 10,
  },
});