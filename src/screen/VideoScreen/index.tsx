import React, {useContext, useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import {IconButton} from 'react-native-paper';
import Video, {VideoRef} from 'react-native-video';
import {useFocusEffect} from '@react-navigation/native';
import {ThemeContext} from '../../context/themeContext';
import config from '../../context/config';
import Toast from 'react-native-simple-toast';

const {width, height} = Dimensions.get('window');

interface VideoScreenProps {
  navigation: any;
  route: any;
}

const VideoScreen = ({navigation, route}: VideoScreenProps) => {
  const {theme} = useContext(ThemeContext);
  const videoRef = useRef<VideoRef>(null);
  const {surveyId, videoUrl} = route.params;
  const [paused, setPaused] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (videoRef.current) {
        videoRef.current.seek(0);
        setPaused(false);
      }
      setShowButton(false);
    });

    return unsubscribe;
  }, [navigation]);

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (videoRef.current) {
          videoRef.current.pause();
          setPaused(true);
        }
      };
    }, []),
  );

  const onVideoError = (error: any) => {
    Toast.show('Video Error', Toast.LONG);
  };

  const onVideoEnd = () => {
    setPaused(true);
    setShowButton(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const togglePause = () => {
    if (paused) {
      videoRef.current?.seek(0);
      setPaused(false);
    }
    setShowButton(false);
  };

  const handleScreenTouch = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const navigateToSurveyQuestion = () => {
    navigation.navigate('SurveyQuestion', {survey_id: surveyId});
    // setPaused(true);
    // videoRef.current?.pause();
  };
  const navigateToCommentScreen = () => {
    navigation.navigate('CommentScreen', {survey_id: surveyId});
  };

  return (
    <View style={styles.container}>
      <View style={styles.backButton}>
        <IconButton
          icon={'keyboard-backspace'}
          iconColor={theme.colors.white}
          onPress={() => navigation.goBack()}
          style={styles.iconButtonBackground}
        />
      </View>
      <TouchableOpacity
        style={styles.touchableArea}
        onPress={handleScreenTouch}>
        <Video
          source={{
            uri: `${config.graphqlUrl}${videoUrl}`,
          }}
          ref={videoRef}
          style={styles.backgroundVideo}
          volume={1.0}
          resizeMode="cover"
          onError={onVideoError}
          paused={paused}
          onEnd={onVideoEnd}
        />
      </TouchableOpacity>
      {showButton && (
        <View style={styles.pauseButton}>
          <IconButton
            onPress={togglePause}
            icon={paused ? 'play' : 'pause'}
            size={30}
            iconColor={theme.colors.black}
            style={styles.iconButtonBackground}
          />
        </View>
      )}
      <Animated.View style={[styles.bottomRightButtons, {opacity: fadeAnim}]}>
        <IconButton
          icon="file-document-edit-outline"
          iconColor={theme.colors.white}
          size={30}
          onPress={navigateToSurveyQuestion}
          style={styles.iconButtonBackground}
        />
        <IconButton
          icon="chat-processing-outline"
          iconColor={theme.colors.white}
          size={30}
          onPress={navigateToCommentScreen}
          style={styles.iconButtonBackground}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  backButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 1,
  },
  touchableArea: {
    position: 'absolute',
    width: width,
    height: height,
  },
  backgroundVideo: {
    width: width,
    height: height,
  },
  pauseButton: {
    position: 'absolute',
    transform: [{translateX: -15}, {translateY: -15}],
    backgroundColor: 'rgb(248, 246, 246)',
    borderRadius: 25,
    padding: 0,
  },
  bottomRightButtons: {
    position: 'absolute',
    right: 10,
    bottom: 30,
    alignItems: 'center',
  },
  iconButtonBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 5,
  },
});

export default VideoScreen;
