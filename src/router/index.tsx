import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SplashScreen from '../screen/splashScreen';
import LoginScreen from '../screen/LoginScreen';
import LandingScreen from '../screen/LandingScreen';
import VideoScreen from '../screen/VideoScreen';
import SurveyQuestionScreen from '../screen/SurveyQuestionScreen';
import CommentScreen from '../screen/CommentScreen';

const Router = () => {
  const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="SplashScreen" component={SplashScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="LandingScreen" component={LandingScreen} />
      <Stack.Screen name="VideoScreen" component={VideoScreen} />
      <Stack.Screen name="SurveyQuestion" component={SurveyQuestionScreen} />
      <Stack.Screen name="CommentScreen" component={CommentScreen} />
    </Stack.Navigator>
  );
};
export default Router;
