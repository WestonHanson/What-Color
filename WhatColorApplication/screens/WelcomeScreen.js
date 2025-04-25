import React from 'react';
// import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity,ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import logo from '../assets/wclogo.png'; 
import Wardrobe from '../assets/Wardrobe.png';
import uploadicon from '../assets/upload-icon.png';
import match from '../assets/match.jpg';
import savebutton from '../assets/Savebutton.png';


export default function LoginScreen() {
  const navigation = useNavigation(); // Initialize navigation

  return (

    <ScrollView style={{ backgroundColor: '#fff' }}>
    
      <View style={styles.container}>
        {/* LOGO */}
        <Image source={logo} style={styles.logo} />

        {/* Welcome Heading */}
        <Text style={styles.heading}>Welcome to WhatColor!</Text>
        <Text style={styles.subheading}>Discover Your Colors!</Text>
        <Text style={styles.guide}>Here is Your Guide Book!</Text>

      
        <View style={styles.warimg}>
          <Image source={uploadicon} style={styles.Wardrobe} />
          <Text style={styles.detect}>
            <Text style={{ fontWeight: 'bold' }}>Color Detection: </Text> 
            Upload a picture and let our AI detect the main color and color family for you.
          </Text>
        </View>
            
        
        <View style={styles.warimg}>
          <Image source={match} style={styles.Wardrobe} />
          <Text style={styles.build}>
            <Text style={{ fontWeight: 'bold' }}>Build Your Outfits :</Text> 
            Compare outfit items and see what matches best. 
          </Text>
        </View>
        

        
        <View style={styles.warimg}>
               
          <Text style={styles.SaveButtonText}>Save</Text>
      
          <Text style={styles.save}>
            <Text style={{ fontWeight: 'bold' }}>Save: </Text>
            Add your favorite outfits and detections to your wardrobe. 
          </Text>
        </View>
     
        <View style={styles.warimg}>
          <Image source={Wardrobe} style={styles.Wardrobe} /> 
          <Text style={styles.wardrobe}>
            <Text style={{ fontWeight: 'bold' }}>Wardrobe: </Text>
           Customize and view everything you’ve saved in one place
          </Text>
        </View>


      {/* Get Started Button */}
      <TouchableOpacity style={styles.GetStartedbutton} onPress={() => navigation.navigate('Main')}>
        <Text style={styles.GetStartedbuttonText}>GET STARTED</Text>
      </TouchableOpacity>

      </View>
    </ScrollView>
      
  );
}    

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    width: 200, 
    height: 200, 
    marginBottom:5,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  subheading: {
    fontSize: 18,
    color: '#000',
    marginBottom:20,
  },
  warimg: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 10,
  },
  guide:{
    fontSize: 18,
    color: '#000',
    marginBottom:20,
    color:'#000',
    textDecorationLine:'underline',
  },
  detect:{
    fontSize: 15,
    color: '#000',
    marginBottom:20,
  },
  build:{
    fontSize: 15,
    color: '#000',
    marginBottom:20,  
  },
  save:{
    fontSize: 15,
    color: '#000',
    marginBottom:20,
    marginHorizontal:3,
  },
  wardrobe:{
    fontSize: 15,
    color: '#000',
    marginBottom:20,
    marginHorizontal:1,
  },
  GetStartedbutton: {
    width: '80%',
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    marginBottom: 20,
  },
  GetStartedbuttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  Wardrobe: {
    width: 30,
    height: 30,
    marginBottom: 5,
  },
  savebutton: {
    width: '20%',
    height: 40,
    marginBottom: 5,
  },
});