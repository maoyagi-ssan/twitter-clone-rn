import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Colors } from '../utils/theme';

interface AvatarProps {
  uri: string;
  size?: number;
}

const Avatar: React.FC<AvatarProps> = ({ uri, size = 40 }) => {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
  },
});

export default Avatar;
