import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Import icons
import HomeIcon from '../assets/wc-inactive-icon.png';
import HomeIconActive from '../assets/wc-icon.png'; // Active version for Home
import WardrobeIcon from '../assets/Wardrobe.png';
import MatchIcon from '../assets/match.png';

const navButtons = [
  { label: 'Wardrobe', icon: WardrobeIcon, screen: 'Wardrobe' },
  { label: 'Home', icon: HomeIcon, screen: 'Home' },
  { label: 'Build Outfit', icon: MatchIcon, screen: 'Build Outfit' },
];

export default function FooterNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom || 12 }]}>
      {navButtons.map(({ label, icon, screen }) => {
        const isActive = route.name === screen;
        // For Home button, use the appropriate icon without tinting.
        const imageSource =
          label === 'Home'
            ? (isActive ? HomeIconActive : HomeIcon)
            : icon;
        return (
          <TouchableOpacity
            key={label}
            style={styles.footerItem}
            onPress={() => navigation.navigate(screen)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
                source={imageSource}
                style={[
                    styles.footerIcon,
                    // For Home button, override tintColor to allow the custom image colors.
                    label === 'Home'
                    ? {} 
                    : isActive ? { tintColor: '#000'} : { tintColor: '#666666' },
                ]}
            />
            <Text style={[styles.footerText, isActive && styles.footerTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    borderTopWidth: 1,
    borderColor: '#c2c2c2',
    backgroundColor: '#fafafa',
    paddingVertical: 12,
  },
  footerItem: {
    alignItems: 'center',
    flex: 1,
  },
  footerIcon: {
    width: 32,
    height: 32,
    marginBottom: 4,
    resizeMode: 'contain',
    //tintColor: '#666666',
  },
  footerIconActive: {
    tintColor: '#000',
  },
  footerText: {
    fontSize: 12,
    color: '#666666',
  },
  footerTextActive: {
    color: '#000',
    fontWeight: '600',
  },
});