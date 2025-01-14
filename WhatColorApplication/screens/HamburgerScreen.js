import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import FolderScreen from './FolderScreen';
import SettingsScreen from './SettingsScreen';
import DrawerContent from '../components/DrawerContent';

const Drawer = createDrawerNavigator();

export default function HamburgerScreen() {
  return (
    <Drawer.Navigator drawerContent={(props) => <DrawerContent {...props} />}>
  <Drawer.Screen name="Folder" component={FolderScreen} />
  <Drawer.Screen name="Settings" component={SettingsScreen} />
</Drawer.Navigator>
  );
}