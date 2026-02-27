import {useContext, useEffect} from 'react';
import {StyleSheet, SafeAreaView, Image, View} from 'react-native';
import {ThemeContext} from '../../context/themeContext';
import GradientText from '../../component/gradientText';

interface SplashScreenProps {
  navigation: any;
}

const SplashScreen = ({navigation}: SplashScreenProps) => {
  const {theme} = useContext(ThemeContext);

  useEffect(() => {
    setTimeout(() => {
      navigation.navigate('LoginScreen');
    }, 2000);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Image
        style={styles.image}
        source={require('../../assets/Sides_Logo.png')}
      />
      <View style={styles.titleContainer}>
        <GradientText
          fontSize={40}
          fontWeight="700"
          fontFamily={theme.fonts.regular}>
          {theme.loginScreenText.title}
        </GradientText>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  image: {width: 159, height: 163},
});
export default SplashScreen;
