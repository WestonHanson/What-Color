import React, { useState, useEffect }  from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store'; // For secure password and email

export default function DrawerContent({ navigation }) {
  const [modalDelete, setModalDelete] = useState(false);
  const [deleting, setDeleting] = useState(false); // To prevent double clicks on Delete

  const Delete_User_API_URL = "https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/delete-user-account";

  useEffect(() =>{
    setModalDelete(false);
  }, []);

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      const userEmail = await SecureStore.getItemAsync('mySecretKey1');
      
      if(userEmail == 'demo@gmail.com') {
        alert("Cannot delete demo account.");
        setDeleting(false);
        return;
      }
      
      console.log('Useremail: ', userEmail);
      const formData = {
          'email': userEmail,
      };

      const response = await fetch(Delete_User_API_URL, {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
          // 'email': userEmail,
      });

      const data = await response.json();
      console.log('Data: ', data);
      if (data.dynamodb_deleted) {
        navigation.navigate('Login');
      } else {
        alert("Error deletting account.")
        setDeleting(false);
        return;
      }
    } catch (error) {
        console.log('Error: ', error)
        setDeleting(false);
        return;
    }
    
  };

  return (
    <View style={styles.drawerContainer}>
      {/* Menu Items */}
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Home')} // Navigate to Home
      >
        <Text style={styles.menuText}>Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Build Outfit')} // Navigate to Compare
      >
        <Text style={styles.menuText}>Build Outfit</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Wardrobe')} // Navigate to Folder
      >
        <Text style={styles.menuText}>Wardrobe</Text>
      </TouchableOpacity>

      {/* Just a sec I am working on the welcome page.*/}

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Welcome')} // Navigate to Folder
      >
        <Text style={styles.menuText}>Welcome</Text>
      </TouchableOpacity>

{/* Just a sec I am working on the welcome page.*/}


      {/* Sign Out Button */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })} // Reset to Login screen
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
      
      <View style={styles.DeleteContainer}>
        <TouchableOpacity onPress={() => setModalDelete(true)}>
          <Text style={styles.DeleteLink}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      {/* Modal for Confirmation */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalDelete}
        onRequestClose={() => setModalDelete(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>Are you sure you want to delete your account?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalDelete(false)} // Close modal without action
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={deleteAccount} // Proceed with deletion
                disabled={deleting}
              >
                <Text style={styles.modalButtonText}>
                  {deleting ? 'Deleting...' : 'Yes, Delete'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    marginTop:30,
  },
  menuItem: {
    marginVertical: 10,
  },
  menuText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  signOutButton: {
    marginTop: 480,
    padding: 10,
    backgroundColor: '#000',
    borderRadius: 5,
    alignItems: 'center',
  },
  signOutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  DeleteContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  DeleteLink: {
    fontSize: 14,
    color: '#FF0000',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // Semi-transparent background
  },
  modalContainer: {
    width: 300,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelButton: {
    backgroundColor: '#808080',
    padding: 10,
    borderRadius: 5,
    width: '45%',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#C41E3A',
    padding: 10,
    borderRadius: 5,
    width: '45%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
