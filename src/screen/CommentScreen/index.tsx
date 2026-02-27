import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import {ActivityIndicator, IconButton, Title} from 'react-native-paper';
import client from '../../auth/apollo';
import {
  ADD_COMMENT,
  ADD_OR_UPDATE_COMMENT_LIKE,
  SAVE_SURVEY_QUESTION_ANSWER,
} from '../../auth/graphqlMutation';
import {UserContext} from '../../context/userContext';
import {
  GET_SURVEY_COMMENTS_BY_COMMENT_ID,
  GET_SURVEY_COMMENTS_BY_SURVEY_ID,
} from '../../auth/graphqlQuery';
import {useFocusEffect} from '@react-navigation/native';
import RepliesComponent from '../../component/RepliesComponent';
import SocketService from '../../SocketService';
import Toast from 'react-native-simple-toast';
import {ApolloError} from '@apollo/client';
import {ThemeContext} from '../../context/themeContext';

interface PrimaryQuestionAnswerType {
  id: number;
  user_id: number;
  survey_id: number;
  comment: string;
  created_at: string;
  updated_at: string;
  answer: string;
  likes: number;
  dislikes: number;
  user: {
    first_name: string;
    last_name: string;
  };
}

const CommentScreen = ({navigation, route}: any) => {
  const {theme} = useContext(ThemeContext);
  const {survey_id} = route.params;
  const {user} = useContext(UserContext);
  const [newComment, setNewComment] = useState('');
  const [commentList, setCommentList] = useState<PrimaryQuestionAnswerType[]>(
    [],
  );
  const [primaryQuestionAnswers, setPrimaryQuestionAnswers] = useState<
    PrimaryQuestionAnswerType[]
  >([]);
  const [primaryQuestionOptions, setPrimaryQuestionOptions] = useState<any>({});
  const [activeCommentId, setActiveCommentId] = useState<number | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSurveyComments = useCallback(async () => {
    setIsLoading(true);
    try {
      const {data} = await client.query({
        query: GET_SURVEY_COMMENTS_BY_SURVEY_ID,
        variables: {
          surveyId: survey_id,
          page: 1,
          limit: 40,
        },
        fetchPolicy: 'network-only',
      });
      if (data && data?.getSurveyCommentsBySurveyID) {
        setCommentList(data?.getSurveyCommentsBySurveyID?.surveyComments);
        setPrimaryQuestionAnswers(
          data?.getSurveyCommentsBySurveyID?.primaryQuestionAnswers,
        );
        setPrimaryQuestionOptions(
          JSON.parse(
            data?.getSurveyCommentsBySurveyID?.primaryQuestion.options,
          ),
        );
      }
      setIsLoading(false);
      scrollViewRef.current?.scrollToEnd({animated: true});
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
        setIsLoading(false);
      } else {
        Toast.show('error', Toast.LONG);
        setIsLoading(false);
      }
    }
  }, [survey_id]);

  useFocusEffect(
    useCallback(() => {
      fetchSurveyComments();
    }, [fetchSurveyComments]),
  );

  useEffect(() => {
    // Handle new comment event
    const handleNewComment = async (comment: any) => {
      try {
        const {data} = await client.query({
          query: GET_SURVEY_COMMENTS_BY_COMMENT_ID,
          variables: {
            commentId: comment.id,
            surveyId: comment.survey_id,
          },
        });
        if (data && data?.getSurveyCommentByCommentId) {
          const updateCommentList =
            data?.getSurveyCommentByCommentId?.surveyComments;
          setCommentList((prevCommentList: any) => [
            ...prevCommentList,
            ...updateCommentList,
          ]);

          let primaryQuestion =
            data?.getSurveyCommentByCommentId?.primaryQuestion;

          let primaryQuestionAnswersUpdate =
            data?.getSurveyCommentByCommentId?.primaryQuestionAnswers;
          const primaryQuestionOptionsUpdate = JSON.parse(
            data?.getSurveyCommentByCommentId?.primaryQuestion.options,
          );

          const userAnswerExists = primaryQuestionAnswersUpdate.some(
            (answer: any) => answer.user_id === comment.user_id,
          );

          if (!userAnswerExists) {
            try {
              const {data} = await client.mutate({
                mutation: SAVE_SURVEY_QUESTION_ANSWER,
                variables: {
                  surveyQuestionAnswerData: {
                    answer: primaryQuestionOptionsUpdate.option_a,
                    question_id: primaryQuestion.id,
                    survey_id: survey_id,
                    user_id: user.id,
                  },
                },
              });
              const savedQuestion = data?.saveSurveyQuestionAnswer;
              setPrimaryQuestionAnswers(prevAnswers => [
                ...prevAnswers,
                savedQuestion,
              ]);
            } catch (error) {
              if (error instanceof ApolloError) {
                Toast.show(error.message, Toast.LONG);
              } else {
                Toast.show('error', Toast.LONG);
              }
            }
          } else {
            setPrimaryQuestionAnswers(
              data?.getSurveyCommentByCommentId?.primaryQuestionAnswers,
            );
            setPrimaryQuestionOptions(
              JSON.parse(
                data?.getSurveyCommentByCommentId?.primaryQuestion.options,
              ),
            );
          }

          // setPrimaryQuestionAnswers(
          //   data?.getSurveyCommentByCommentId?.primaryQuestionAnswers,
          // );
          // setPrimaryQuestionOptions(
          //   JSON.parse(
          //     data?.getSurveyCommentByCommentId?.primaryQuestion.options,
          //   ),
          // );
        }
        scrollViewRef.current?.scrollToEnd({animated: true});
      } catch (error) {
        if (error instanceof ApolloError) {
          Toast.show(error.message, Toast.LONG);
        } else {
          Toast.show('error', Toast.LONG);
        }
      }
    };

    // Subscribe to socket events
    SocketService.socket.on('newComment', handleNewComment);

    // Clean up event listeners on component unmount
    return () => {
      SocketService.socket.off('newComment', handleNewComment);
    };
  }, []);

  const getCommentStyle = (userId: number) => {
    const userAnswer = primaryQuestionAnswers.find(
      answer => answer.user_id === userId,
    );

    if (userAnswer && userAnswer.answer === primaryQuestionOptions.option_a) {
      return {
        backgroundColor: theme.colors.primaryBlue,
        alignSelf: 'flex-start',
      };
    } else if (
      userAnswer &&
      userAnswer.answer === primaryQuestionOptions.option_b
    ) {
      return {
        backgroundColor: theme.colors.primaryOrange,
        alignSelf: 'flex-end',
      };
    }

    return {
      backgroundColor: theme.colors.primaryBlue,
      alignSelf: 'flex-start',
    };
  };

  const getUserName = (userId: number) => {
    const userAnswer = primaryQuestionAnswers.find(
      answer => answer.user_id === userId,
    );
    return userAnswer
      ? `${userAnswer.user.first_name} ${userAnswer.user.last_name}`
      : '';
  };

  const handleLike = async (commentID: number, isLiked: boolean) => {
    try {
      const {data} = await client.mutate({
        mutation: ADD_OR_UPDATE_COMMENT_LIKE,
        variables: {
          surveyCommentLikesInput: {
            comment_id: commentID,
            is_like: isLiked,
            user_id: user.id,
          },
        },
      });
      await fetchSurveyComments();
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('Error', Toast.LONG);
      }
    }
  };

  const handleAddComment = async () => {
    try {
      const {data} = await client.mutate({
        mutation: ADD_COMMENT,
        variables: {
          createSurveyCommentData: {
            comment: newComment,
            survey_id: survey_id,
            user_id: user.id,
          },
        },
      });
      setNewComment('');
      scrollViewRef.current?.scrollToEnd({animated: true});
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('Error:>>>', Toast.LONG);
      }
    }
  };

  const handleJoinRing = (comment: any) => {
    setActiveCommentId(activeCommentId === comment.id ? null : comment.id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.titleHeader}>Comments</Title>
        <IconButton
          icon={'window-close'}
          size={20}
          iconColor={theme.colors.white}
          onPress={() => navigation.navigate('LandingScreen')}
          style={styles.iconButtonBackground}
        />
      </View>

      {isLoading ? (
        
        <View></View>
      ) : commentList.length === 0 ? (
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
          <Title style={{textAlign: 'center', fontSize: 26, fontWeight: '500'}}>
            No Comments
          </Title>
        </View>
      ) : null}

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}>
        {commentList.map(comment => (
          <View key={comment.id}>
            <View
              style={[
                styles.commentBox,
                {
                  backgroundColor: getCommentStyle(comment.user_id)
                    .backgroundColor,
                  alignSelf: getCommentStyle(comment.user_id).alignSelf as
                    | 'flex-start'
                    | 'flex-end',
                },
              ]}>
              <Text style={[styles.commentText, {color: theme.colors.black}]}>
                {comment.comment}
              </Text>
              <View style={styles.commentFooter}>
                <Text style={styles.author}>
                  {getUserName(comment.user_id)}
                </Text>
                <View style={styles.likeContainer}>
                  <Text style={styles.likeCount}>{comment.likes}</Text>
                  <IconButton
                    icon={'thumb-up'}
                    iconColor={comment.likes > 0 ? 'green' : theme.colors.white}
                    size={20}
                    onPress={() => handleLike(comment.id, true)}
                  />
                </View>
                <Text style={styles.likeCount}>{comment.dislikes}</Text>
                <IconButton
                  icon={'thumb-down'}
                  iconColor={comment.dislikes > 0 ? 'red' : theme.colors.white}
                  size={20}
                  onPress={() => handleLike(comment.id, false)}
                />
              </View>
              <TouchableOpacity
                style={styles.repliesButton}
                onPress={() => handleJoinRing(comment)}>
                <Text style={styles.replies}>Join this Ring</Text>
              </TouchableOpacity>
            </View>
            {activeCommentId === comment.id && (
              <RepliesComponent
                commentId={comment.id}
                commentUserId={comment.user_id}
                primaryQuestionAnswers={primaryQuestionAnswers}
                primaryQuestionOptions={primaryQuestionOptions}
                onClose={() => setActiveCommentId(null)}
              />
            )}
          </View>
        ))}
      </ScrollView>
      <View
        style={[styles.inputContainer, {backgroundColor: theme.colors.white}]}>
        <TextInput
          style={styles.input}
          placeholder="Start a New Ring"
          value={newComment}
          onChangeText={setNewComment}
          onSubmitEditing={handleAddComment}
        />
        <IconButton
          icon="send"
          size={24}
          iconColor={theme.colors.primaryBlue}
          onPress={handleAddComment}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  titleHeader: {
    fontWeight: '500',
    fontSize: 24,
  },
  scrollViewContent: {
    marginVertical: 10,
    paddingBottom: 20,
  },
  commentBox: {
    borderRadius: 10,
    padding: 16,
    width: '70%',
    marginBottom: 16,
  },
  replyBox: {
    borderRadius: 10,
    padding: 10,
    marginVertical: 5,
    width: '80%',
  },
  commentText: {
    fontSize: 16,
    marginBottom: 8,
  },
  commentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  author: {
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 10,
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeCount: {
    fontSize: 14,
    marginLeft: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    borderRadius: 10,
    paddingHorizontal: 16,
    elevation: 5,
  },
  input: {
    flex: 1,
    height: 40,
  },
  repliesButton: {
    marginTop: 8,
  },
  replies: {
    fontSize: 16,
    fontWeight: 'bold',
    // color: '#6C3483',
  },
  iconButtonBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 5,
  },
});

export default CommentScreen;
