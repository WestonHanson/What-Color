import React, { useState, useEffect } from "react";
import { 
    View, 
    Text, 
    FlatList, 
    TouchableOpacity, 
    StyleSheet, 
    Image, 
    Modal, 
    TextInput, 
    Alert,
    SafeAreaView
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from 'expo-secure-store';
import logo from "../assets/wclogo.png";
import Wardrobe from '../assets/Wardrobe.png';
import NavBar from './NavBar';
import WardrobeIcon from '../assets/Wardrobe.png';
import HomeIcon from '../assets/wc-icon.png';
import MatchIcon from '../assets/match.png';
import CustomHeader from './CustomHeader';

const FolderScreen = () => {
    const navigation = useNavigation();
    const [folders, setFolders] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const [folderToDelete, setFolderToDelete] = useState(null);

    const Add_Folder_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/add-folder";
    const Delete_Folder_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/delete-folder";
    const Show_Images_API_URL = "https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/get-all-images"; //Might not need this one
    const Get_All_Folders_API_URL = "https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/get-folders";

    useEffect(() => {
        loadFolders();
        setDeleteModalVisible(false);
    }, []);

    const loadFolders = async () => {
        try {
            const storedFolders = await AsyncStorage.getItem("folders");
            console.log("Stored Folders: ", storedFolders);

            let data = null;
            let folders = null;
            try {
                const userEmail = await SecureStore.getItemAsync('mySecretKey1');

                console.log('Useremail: ', userEmail);
                let formData = {
                    "email": userEmail,
                };

                const response = await fetch(Get_All_Folders_API_URL, {
                    method: 'POST',
                    headers: {
                    'Content-Type': 'multipart/form-data',
                    },
                    body: JSON.stringify(formData),
                });

                data = await response.json();
                console.log('Data: ', data);
                const body = JSON.parse(data.body);
                console.log("Body: ", body);

                folders = body.folders;
                console.log("Folders: ", folders);
            } catch (error) {
                console.log('Error: ', error)
            }
            
            // // Function to transform a single file path into a list of folders
            // const transformPath = (path) => {
            //     // Split the path by '/' and remove the email part by slicing from index 1
            //     const pathParts = path.split('/').slice(1); // Remove the email part and split the rest
              
            //     // Remove any empty string from the array (if the path ends with a '/')
            //     const filteredParts = pathParts.filter(part => part !== "");
              
            //     // Map each part to an object with the name property, capitalize the first letter of each part
            //     return filteredParts.map(part => ({
            //       name: part.charAt(0).toUpperCase() + part.slice(1) // Capitalize the first letter of each folder name
            //     }));
            // };
            
            // // Apply transformation to the files array
            // const transformedData = transformPath(data.files[0]);
            
            // console.log(transformedData);

            // const storedFolders = transformedData

            // const storedFolders = data;
            
            if (folders) {
                // setFolders(JSON.parse(storedFolders));
                const formattedFolders = folders.map(folder => ({ name: folder }));
                setFolders(formattedFolders);

                console.log("Folders: ", formattedFolders);
            } else {
                setFolders([{ name: "Pictures" }, { name: "Favorites" }]);
            }
        } catch (error) {
            console.error("Error loading folders:", error);
        }
    };

    const addFolder = async () => {
        if (!newFolderName.trim()) {
            alert("Folder name cannot be empty!");
            setModalVisible(false);
            return;
        }

        try {
            console.log("Adding Folder:", newFolderName);
            const updatedFolders = [...folders, { name: newFolderName }];
            setFolders(updatedFolders);
            await AsyncStorage.setItem("folders", JSON.stringify(updatedFolders));

            try {
                const userEmail = await SecureStore.getItemAsync('mySecretKey1');
                console.log('Useremail: ', userEmail);
                formData = {
                    "email": userEmail,
                    "folder": newFolderName,
                };

                const response = await fetch(Add_Folder_API_URL, {
                    method: 'POST',
                    headers: {
                    'Content-Type': 'multipart/form-data',
                    },
                    body: JSON.stringify(formData),
                });

                const data = await response.json();
                console.log('Data: ', data);
                setModalVisible(false);
            } catch (error) {
                console.log('Error: ', error)
                setModalVisible(false)
            }

            setNewFolderName("");
            setModalVisible(false);
        } catch (error) {
            console.error("Error adding folder:", error);
            setModalVisible(false)
        }
    };

    const confirmDeleteFolder = (folderName) => {
        setFolderToDelete(folderName);
        setDeleteModalVisible(true);    
    };

    const deleteFolder = async () => {
        if (!folderToDelete) return;

        try {
            const updatedFolders = folders.filter(folder => folder.name !== folderToDelete);
            setFolders(updatedFolders);
            await AsyncStorage.setItem("folders", JSON.stringify(updatedFolders));
            console.log(`Folder "${folderToDelete}" deleted.`);

            try {
                const userEmail = await SecureStore.getItemAsync('mySecretKey1');
                console.log('Useremail: ', userEmail);
                formData = {
                    "email": userEmail,
                    "folder_path": folderToDelete,
                };

                const response = await fetch(Delete_Folder_API_URL, {
                    method: 'POST',
                    headers: {
                    'Content-Type': 'multipart/form-data',
                    },
                    body: JSON.stringify(formData),
                });

                const data = await response.json();
                console.log('Data: ', data);
                setDeleteModalVisible(false);
            } catch (error) {
                console.log('Error: ', error);
                setDeleteModalVisible(false);
            }

        } catch (error) {
            console.error("Error deleting folder:", error);
            setDeleteModalVisible(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <CustomHeader title="Wardrobe" showLogo={false} showMenuIcon={true} />
            <View style={styles.content}>

                {/* Folder List */}
                <FlatList
                    data={folders}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.folderItem} 
                            onPress={() => navigation.navigate("FolderContents", { folderName: item.name })}
                        >
                            <Image source={Wardrobe} style={styles.Wardrobe} />
                            <Text style={styles.folderText}>{item.name}</Text>
                            <TouchableOpacity onPress={() => confirmDeleteFolder(item.name)}>
                                <Text style={styles.deleteText}>-</Text>
                            </TouchableOpacity>
                        </TouchableOpacity>
                    )}
                />

                {/* Add New Folder Button */}
                <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                    <Text style={styles.addText}>+ Add To Wardrobe</Text>
                </TouchableOpacity>
            </View>

            {/* Modal for Adding Folder */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Item</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Item Name"
                            value={newFolderName}
                            onChangeText={setNewFolderName}
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.modalButton} onPress={addFolder}>
                                <Text style={styles.modalButtonText}>Add</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                visible={deleteModalVisible}
                transparent={true}
                animationType="slide"
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Are you sure you want to delete?</Text>
                        <Text style={styles.modalWarning}>This action cannot be undone.</Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.modalButton} onPress={deleteFolder}>
                                <Text style={styles.modalButtonText}>Delete</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* NavBar at the bottom */}
            <NavBar />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#fff",
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 10,
    },
    logoContainer: {
        alignItems: "center",
        marginBottom: 20,
    },
    logo: {
        width: 90,
        height: 90,
        resizeMode: "contain",
    },
    logoLine: {
        marginTop: 5,
        borderBottomWidth: 1,
        borderBottomColor: "#000",
        width: "80%",
    },
    folderItem: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
        justifyContent: "space-between",
        width: '100%',
    },
    Wardrobe: {
        width: 24,
        height: 24,
        marginRight: 15,
    },
    folderText: {
        fontSize: 18,
        flex: 1,
    },
    deleteText: {
        fontSize: 25,
        color: "#000",
        marginLeft: 10,
    },
    addButton: {
        marginTop: 20,
        padding: 15,
        backgroundColor: "#000",
        borderRadius: 5,
        alignItems: "center",
        marginBottom: 25,
        width: '100%',
    },
    addText: {
        color: "#fff",
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    modalContent: {
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 10,
        width: "80%",
        alignItems: "center",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
    },
    modalWarning: {
        fontSize: 16,
        color: "red",
        marginTop: 10,
        textAlign: "center",
    },
    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
        marginTop: 20,
    },
    modalButton: {
        backgroundColor: "#000",
        padding: 10,
        borderRadius: 5,
        width: "45%",
        alignItems: "center",
    },
    modalButtonText: {
        color: "#fff",
        fontSize: 16,
    },
    cancelButton: {
        backgroundColor: "#777",
    },
});

export default FolderScreen;

