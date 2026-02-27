import {useContext, useEffect, useState} from 'react';
import {View, StyleSheet, Dimensions, ImageBackground} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import client from '../../auth/apollo';
import {GET_ALL_SURVEY} from '../../auth/graphqlQuery';
import {ApolloError} from '@apollo/client';
import Toast from 'react-native-simple-toast';
import config from '../../context/config';
import {ThemeContext} from '../../context/themeContext';

const {width, height} = Dimensions.get('window');

interface LandingScreenProps {
  navigation: any;
}
type CurrentSurveyType = {
  id: number;
  video_url: string;
};

const LandingScreen = ({navigation}: LandingScreenProps) => {
  const [surveys, setSurveys] = useState([]);
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const {theme} = useContext(ThemeContext);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const handleSwipedRight = () => {
    const actualIndex = currentIndex % surveys.length;
    const currentSurvey: CurrentSurveyType = surveys[actualIndex];
    navigation.navigate('VideoScreen', {
      surveyId: currentSurvey.id,
      videoUrl: currentSurvey.video_url,
    });
    setCurrentIndex(currentIndex + 1);
  };
  const fetchSurveys = async () => {
    try {
      const {data} = await client.query({
        query: GET_ALL_SURVEY,
        variables: {
          page: 1,
          limit: 10,
          search: null,
          sortBy: 'created_at',
          sortOrder: 'DESC',
          filterBy: 'status',
          filterValue: 'active',
        },
      });

      if (data && data?.getAllSurveys) {
        const imageUris = data.getAllSurveys.map(
          (item: {image_url: string}) =>
            `${config.graphqlUrl}${item.image_url}`,
        );
        setImages(imageUris);
        setSurveys(data.getAllSurveys);
      }
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('error', Toast.LONG);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Swiper
        cards={images}
        renderCard={card => {
          return (
            <View style={styles.card}>
              <ImageBackground
                source={{uri: card}}
                style={{width: width, height: height}}
                imageStyle={{resizeMode: 'cover'}}
              />
            </View>
          );
        }}
        onSwipedRight={handleSwipedRight}
        onSwipedLeft={() => setCurrentIndex(currentIndex + 1)}
        cardIndex={currentIndex % images.length}
        backgroundColor={theme.colors.white}
        cardVerticalMargin={0}
        cardHorizontalMargin={0}
        stackSize={3}
        infinite={true}
        verticalSwipe={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    flex: 1,
  },
});
export default LandingScreen;
