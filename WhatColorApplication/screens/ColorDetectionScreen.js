import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import CustomHeader from './CustomHeader';

export default function ColorDetectionPage() {
  const navigation = useNavigation();
  const route = useRoute();
  const { imageURI } = route.params || {};

  const [coordinates, setCoordinates] = useState({ x: 0, y: 0 });
  const [originalImageDimensions, setOriginalImageDimensions] = useState({ width: 0, height: 0 });
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [isLoadingColor, setIsLoadingColor] = useState(false);
  const [colorData, setColorData] = useState(null);
  const [folders, setFolders] = useState([]);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // APIs
  const DETECT_API = 'https://61qxaz5014.execute-api.us-east-1.amazonaws.com/prod/detect';
  const SAVE_API   = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/upload';
  const GET_FOLDERS_API = 'https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/get-folders';

  // helper: capitalize & split words
  const formatColorName = (rawName, rawFamily) => {
    const name = rawName.toLowerCase();
    const fam  = rawFamily.toLowerCase();
    const prefix = name.endsWith(fam) ? name.slice(0, name.length - fam.length) : '';
    const parts = prefix ? [prefix, fam] : [fam];
    return parts
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const formattedColor  = colorData ? formatColorName(colorData.color_name, colorData.color_family) : '';
  const formattedFamily = colorData
    ? colorData.color_family.charAt(0).toUpperCase() + colorData.color_family.slice(1)
    : '';

  // calculate display size on mount / image change
  useEffect(() => {
    if (!imageURI) return;
    Image.getSize(
      imageURI,
      (w, h) => {
        setOriginalImageDimensions({ width: w, height: h });
        const screenW = Dimensions.get('window').width - 32; // account for horizontal padding
        const aspect = h / w;
        setImageDimensions({ width: screenW, height: screenW * aspect });
      },
      () => {
        // fallback
        setImageDimensions({ width: Dimensions.get('window').width - 32, height: 300 });
      }
    );
    setColorData(null);
    setCoordinates({ x: 0, y: 0 });
  }, [imageURI]);

  const getClickCoordinate = event => {
    setIsLoadingColor(true);
    const { locationX, locationY } = event.nativeEvent;
    setCoordinates({ x: locationX, y: locationY });

    const { width: dispW, height: dispH } = imageDimensions;
    const { width: origW, height: origH } = originalImageDimensions;
    if (!origW || !origH) {
      Alert.alert('Error', 'Image dimensions not loaded.');
      setIsLoadingColor(false);
      return;
    }

    const scale = Math.min(dispW / origW, dispH / origH);
    const renderedW = origW * scale;
    const renderedH = origH * scale;
    const offsetX = (dispW - renderedW) / 2;
    const offsetY = (dispH - renderedH) / 2;

    const xOnImage = locationX - offsetX;
    const yOnImage = locationY - offsetY;

    if (xOnImage < 0 || xOnImage > renderedW || yOnImage < 0 || yOnImage > renderedH) {
      Alert.alert('Please tap inside the image.');
      setIsLoadingColor(false);
      return;
    }

    const apiX = Math.round(xOnImage / scale);
    const apiY = Math.round(yOnImage / scale);

    processImageColors({ x: apiX, y: apiY });
  };

  const processImageColors = async coords => {
    try {
      const formData = new FormData();
      const base64 = await FileSystem.readAsStringAsync(imageURI, { encoding: 'base64' });
      const email = await SecureStore.getItemAsync('mySecretKey1');

      formData.append('image-1', {
        uri: imageURI,
        name: 'photo.jpg',
        type: 'image/jpeg',
      });
      formData.append('user_email', email);
      formData.append(
        'coordinates',
        JSON.stringify({ 'image-1': [coords] })
      );

      const res = await fetch(DETECT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData,
      });
      const json = await res.json();
      const det = json.results.images[0].detections[0];
      setColorData({
        color_name: det.color_name,
        color_family: det.roygbiv,
      });
    } catch (e) {
      console.error(e);
      Alert.alert('Error detecting color');
    } finally {
      setIsLoadingColor(false);
    }
  };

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
      setFolders(list.map(name => ({ name })).filter(f => f.name !== 'Outfits'));
    } catch {
      setFolders([{ name: 'Pictures' }, { name: 'Favorites' }]);
    }
  };

  const saveImage = async folder => {
    setIsSaving(true);
    if (!colorData) {
      Alert.alert('Tap the image first to detect a color.');
      setIsSaving(false);
      return;
    }
    try {
      const base64 = await FileSystem.readAsStringAsync(imageURI, { encoding: 'base64' });
      const email = await SecureStore.getItemAsync('mySecretKey1');
      const filename = `${colorData.color_name}:${colorData.color_family}:${Date.now()}.jpg`;
      const payload = { email, filename, body: base64, folder, isBase64Encoded: true };
      const res = await fetch(SAVE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok) setSaveMessage('Image saved!');
      else        setSaveMessage(json.message || 'Save failed');
    } catch (e) {
      console.error(e);
      setSaveMessage('Save error');
    } finally {
      setIsSaving(false);
      setSaveModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <CustomHeader title="Color Detection" showBackButton />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.container}>
          <View style={styles.imageWrapper}>
            <TouchableOpacity activeOpacity={0.8} onPress={getClickCoordinate}>
              <Image
                source={{ uri: imageURI }}
                style={[styles.image, { width: imageDimensions.width, height: imageDimensions.height }]}
              />
              {isLoadingColor && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" />
                </View>
              )}
              {colorData && (
                <View
                  style={[
                    styles.highlight,
                    { left: coordinates.x - 15, top: coordinates.y - 15 },
                  ]}
                />
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Color</Text>
          <TextInput
            style={styles.input}
            value={formattedColor}
            placeholder="Tap image"
            editable={false}
          />

          <Text style={styles.label}>Color Family</Text>
          <TextInput
            style={styles.input}
            value={formattedFamily}
            placeholder="Tap image"
            editable={false}
          />

          <TouchableOpacity
            style={[styles.button, isSaving && styles.buttonDisabled]}
            onPress={async () => {
              await loadFolders();
              setFolderModalVisible(true);
            }}
            disabled={isSaving}
          >
            <Text style={styles.buttonText}>{isSaving ? 'Loading…' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Save result modal */}
      <Modal transparent visible={saveModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>{saveMessage}</Text>
            <TouchableOpacity onPress={() => setSaveModalVisible(false)}>
              <Text style={styles.closeText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Folder selection modal */}
      <Modal transparent visible={folderModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select a Folder</Text>
            <ScrollView style={styles.folderList}>
              {folders.map((f, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.folderItem}
                  onPress={() => {
                    setFolderModalVisible(false);
                    saveImage(f.name);
                  }}
                >
                  <Text style={styles.folderText}>{f.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.modalTitle, { marginTop: 16 }]}>Or create new:</Text>
            <TextInput
              style={[styles.input, { marginVertical: 8 }]}
              placeholder="New folder name"
              value={newFolderName}
              onChangeText={setNewFolderName}
            />
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#009E73' }]}
              onPress={() => {
                if (!newFolderName.trim()) {
                  Alert.alert('Enter a folder name');
                  return;
                }
                setFolderModalVisible(false);
                saveImage(newFolderName.trim());
                setNewFolderName('');
              }}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>
                Create & Save
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setFolderModalVisible(false)} style={{ marginTop: 12 }}>
              <Text style={styles.closeText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { flexGrow: 1, padding: 16, justifyContent: 'space-between' },
  container: { flex: 1, alignItems: 'center' },

  imageWrapper: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
  },
  image: {
    resizeMode: 'cover',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  highlight: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,200,0,0.3)',
    borderWidth: 2,
    borderColor: '#00C853',
  },

  label: {
    alignSelf: 'flex-start',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
    width: '100%',
    paddingHorizontal: 4,
  },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginBottom: 16,
  },

  button: {
    width: '60%',
    height: 48,
    backgroundColor: '#009E73',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  closeText: {
    fontSize: 16,
    color: '#0072B2',
    fontWeight: '600',
  },

  folderList: {
    width: '100%',
    maxHeight: 200,
    marginBottom: 8,
  },
  folderItem: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#eee',
    borderRadius: 8,
    marginBottom: 8,
  },
  folderText: {
    fontSize: 16,
  },
});
