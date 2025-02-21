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
    Alert 
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import logo from "../assets/wclogo.png";
import folderIcon from "../assets/foldericon.png"; 

const FolderScreen = () => {
    const navigation = useNavigation();
    const [folders, setFolders] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const [folderToDelete, setFolderToDelete] = useState(null);

    useEffect(() => {
        loadFolders();
    }, []);

    const loadFolders = async () => {
        try {
            const storedFolders = await AsyncStorage.getItem("folders");
            if (storedFolders) {
                setFolders(JSON.parse(storedFolders));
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
            return;
        }

        try {
            console.log("Adding Folder:", newFolderName);
            const updatedFolders = [...folders, { name: newFolderName }];
            setFolders(updatedFolders);
            await AsyncStorage.setItem("folders", JSON.stringify(updatedFolders));
            setNewFolderName("");
            setModalVisible(false);
        } catch (error) {
            console.error("Error adding folder:", error);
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
        } catch (error) {
            console.error("Error deleting folder:", error);
        }

        setDeleteModalVisible(false);
    };

    return (
        <View style={styles.container}>
            {/* Logo Section */}
            <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <View style={styles.logoContainer}>
                <Image source={logo} style={styles.logo} />
                <View style={styles.logoLine}></View>
            </View>
                </TouchableOpacity>
            

            {/* Folder List */}
            <FlatList
                data={folders}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity 
                        style={styles.folderItem} 
                        onPress={() => navigation.navigate("FolderContents", { folderName: item.name })}
                    >
                        <Image source={folderIcon} style={styles.folderIcon} />
                        <Text style={styles.folderText}>{item.name}</Text>
                        <TouchableOpacity onPress={() => confirmDeleteFolder(item.name)}>
                            <Text style={styles.deleteText}>-</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                )}
            />

            {/* Add New Folder Button */}
            <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                <Text style={styles.addText}>+ Add New Folder</Text>
            </TouchableOpacity>

            {/* Modal for Adding Folder */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Enter Folder Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Folder Name"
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        padding: 20,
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
    },
    folderIcon: {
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
        color: "000",
        marginLeft: 10,
    },
    addButton: {
        marginTop: 20,
        padding: 15,
        backgroundColor: "#000",
        borderRadius: 5,
        alignItems: "center",
        marginBottom: 25,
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

