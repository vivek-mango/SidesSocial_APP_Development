import {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import {ThemeContext} from '../../context/themeContext';
import LinearGradient from 'react-native-linear-gradient';
import GradientText from '../../component/gradientText';
import LoginButton from '../../component/loginButton';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import client from '../../auth/apollo';
import {USER_LOGIN_WITH_SOCIAL_MEDIA} from '../../auth/graphqlMutation';
import {ApolloError} from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-simple-toast';
import {GET_USER_DETAILS_BY_TOKEN} from '../../auth/graphqlQuery';
import {UserContext} from '../../context/userContext';
import config from '../../context/config';

interface LoginScreenProps {
  navigation: any;
}

const LoginScreen = ({navigation}: LoginScreenProps) => {
  const {theme} = useContext(ThemeContext);

  const {user, setUser} = useContext(UserContext);
  const handlePress = () => {};
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      GoogleSignin.configure({
        webClientId: config.webClientId,
        iosClientId: '176886402568-g02uit8d6u9688h63f7t15n5gj2r7bvt.apps.googleusercontent.com',
        scopes: ['profile', 'email'],
      });
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      const {user} = await GoogleSignin.signIn();
      if (user) {
        try {
          const {data} = await client.mutate({
            mutation: USER_LOGIN_WITH_SOCIAL_MEDIA,
            variables: {
              userInput: {
                email: user.email,
                first_name: user.givenName,
                last_name: user.familyName,
                login_with: 'google',
                role_id: 2,
                password: null,
                status: 'active',
              },
            },
          });
          if (data && data?.userLoginWithSocialmedia) {
            AsyncStorage.setItem(
              'token',
              data?.userLoginWithSocialmedia?.token,
            );
            try {
              const res = await client.query({
                query: GET_USER_DETAILS_BY_TOKEN,
                variables: {
                  loginToken: data?.userLoginWithSocialmedia?.token,
                },
              });
              if (res && res?.data) {
                const parsedData = JSON.parse(res.data.getUserDetailsByToken);
                setUser(parsedData);
              }
            } catch (error: any) {
              if (error instanceof ApolloError) {
                Toast.show(error.message, Toast.LONG);
              } else {
                Toast.show(error, Toast.LONG);
              }
            }
            Toast.showWithGravity('Login Successfully', Toast.LONG, Toast.TOP, {
              backgroundColor: 'red',
            });
            setTimeout(() => {
              setIsLoading(false);
              navigation.navigate('LandingScreen');
            }, 2000);
          }
        } catch (error: any) {
          if (error instanceof ApolloError) {
            Toast.show(error.message, Toast.LONG);
          } else {
            Toast.show(error, Toast.LONG);
          }
        }
      }
      setIsLoading(false);
    } catch ({error}: any) {
      setIsLoading(false);
      if (error && error.code === statusCodes.SIGN_IN_CANCELLED) {
        Toast.show('User cancelled the sign-in process', Toast.LONG);
      } else if (error && error.code === statusCodes.IN_PROGRESS) {
        Toast.show('Sign-in is in progress already', Toast.LONG);
      } else if (
        error &&
        error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE
      ) {
        Toast.show('Play Services are not available or outdated', Toast.LONG);
      } else {
        Toast.show('Error:', Toast.LONG);
      }
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/login_screen.png')}
        style={styles.imageBackground}
        imageStyle={styles.image}>
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.3)']}
          style={styles.gradient}
        />

        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/Sides_Logo.png')}
            style={styles.logo}
          />
          <GradientText
            fontSize={35}
            fontWeight="700"
            fontFamily={theme.fonts.regular}>
            {theme.loginScreenText.title}
          </GradientText>

          <Text
            style={[
              styles.logoText,
              {color: theme.colors.white, fontFamily: theme.fonts.regular},
            ]}>
            {theme.loginScreenText.subTitle}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <LoginButton
            onpress={handlePress}
            title="Continue with Apple"
            iconName="apple"
            iconType="font-awesome"
            backgroundColor={theme.colors.black}
            color={theme.colors.white}
          />
          <LoginButton
            onpress={handlePress}
            title="Continue with Facebook"
            iconName="facebook"
            iconType="font-awesome"
            backgroundColor={theme.colors.facebookButtonColor}
            color={theme.colors.white}
          />

          <LoginButton
            loading={isLoading}
            onpress={handleGoogleSignIn}
            title="Continue with Google"
            iconName="google"
            iconType="font-awesome"
            backgroundColor={theme.colors.white}
            color={theme.colors.black}
          />
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageBackground: {
    flex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  logo: {width: 75, height: 75},
  logoText: {
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 35,
    marginHorizontal: 20,
  },
  image: {
    flex: 1,
    resizeMode: 'cover',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
});
export default LoginScreen;
