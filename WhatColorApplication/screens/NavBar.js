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
import HomeIcon from '../assets/home.png';
import WardrobeIcon from '../assets/wardrobe.png';
import MatchIcon from '../assets/match.png';

const navButtons = [
  { label: 'Home', icon: HomeIcon, screen: 'Home' },
  { label: 'Build Outfit', icon: MatchIcon, screen: 'Build Outfit' },
  { label: 'Wardrobe', icon: WardrobeIcon, screen: 'Wardrobe' },
];

export default function FooterNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();

   return (
    <View style={[styles.footer, { paddingBottom: insets.bottom || 12 }]}>
      {navButtons.map(({ label, icon, screen }) => {
        const isActive = route.name === screen;
        return (
          <TouchableOpacity
            key={label}
            style={styles.footerItem}
            onPress={() => navigation.navigate(screen)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
<<<<<<< Updated upstream
                source={imageSource}
                style={[
                    styles.footerIcon,
                    label === 'Home'
                    ? {} 
                    : isActive ? { tintColor: '#000'} : { tintColor: '#666666' },
                ]}
=======
              source={icon}
              style={[
                styles.footerIcon,
                isActive ? styles.footerIconActive : { tintColor: '#666666' },
              ]}
>>>>>>> Stashed changes
            />
            <Text style={[styles.footerText, isActive && styles.footerTextActive]}>
              {label}
            </Text>
            {/* little dot under active tab */}
            {isActive && <View style={styles.activeDot} />}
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
    fontWeight: '700',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#000',
    marginTop: 4,
  },
});