import {useContext, useEffect, useState} from 'react';
import {View, Text, StyleSheet, FlatList, TextInput, Alert} from 'react-native';
import {UserContext} from '../../context/userContext';
import {IconButton} from 'react-native-paper';
import client from '../../auth/apollo';
import {
  GET_COMMENT_REPLIES_BY_COMMENT_ID,
  GET_COMMENT_REPLIES_BY_REPLY_ID,
} from '../../auth/graphqlQuery';
import {CREATE_COMMENT_REPLY} from '../../auth/graphqlMutation';
import SocketService from '../../SocketService';
import Toast from 'react-native-simple-toast';
import {ApolloError} from '@apollo/client';
import {ThemeContext} from '../../context/themeContext';

interface RepliesComponentTypes {
  commentId: number;
  commentUserId: number;
  primaryQuestionAnswers: any[];
  primaryQuestionOptions: any;
  onClose: () => void;
}
const RepliesComponent = ({
  commentId,
  commentUserId,
  primaryQuestionAnswers,
  primaryQuestionOptions,
  onClose,
}: RepliesComponentTypes) => {
  const {theme} = useContext(ThemeContext);
  const {user} = useContext(UserContext);
  const [repl, setRepl] = useState<any>([]);
  const [newReply, setNewReply] = useState('');
  const [replies, setReplies] = useState<any>([]);
  const [inputDisabled, setInputDisabled] = useState(false);

  const handleAddReply = async () => {
    if (repl.length >= 5) {
      setNewReply('');
      Toast.show('Only 6 users can join this ring.', Toast.LONG);
      return;
    }
    try {
      const {data} = await client.mutate({
        mutation: CREATE_COMMENT_REPLY,
        variables: {
          createSurveyCommentReplyData: {
            comment_id: commentId,
            reply_comment: newReply,
            user_id: user.id,
          },
        },
      });
      setNewReply('');
      // onClose();
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('Error:>', Toast.LONG);
      }
    }
  };

  const fetchCommentReplies = async () => {
    try {
      const {data} = await client.query({
        query: GET_COMMENT_REPLIES_BY_COMMENT_ID,
        variables: {
          commentId: commentId,
        },
        fetchPolicy: 'network-only',
      });
      if (data && data.getCommentRepliesByCommentId) {
        setRepl(data.getCommentRepliesByCommentId);
      }
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('Error:>', Toast.LONG);
      }
    }
  };

  useEffect(() => {
    fetchCommentReplies();
  }, [commentId]);

  useEffect(() => {
    const lastReply = repl.length > 0 ? repl[repl.length - 1] : null;

    const userAnswer = primaryQuestionAnswers.find(
      answer => answer.user_id === commentUserId,
    );

    const currentUserAnswer = primaryQuestionAnswers.find(
      answer => answer.user_id === user.id,
    );

    const lastReplyUserAnswer = lastReply
      ? primaryQuestionAnswers.find(
          answer => answer.user_id === lastReply.user_id,
        )
      : null;

    if (lastReplyUserAnswer) {
      if (
        lastReplyUserAnswer.answer === primaryQuestionOptions.option_a &&
        currentUserAnswer?.answer === primaryQuestionOptions.option_b
      ) {
        setInputDisabled(false);
      } else if (
        lastReplyUserAnswer.answer === primaryQuestionOptions.option_b &&
        currentUserAnswer?.answer === primaryQuestionOptions.option_a
      ) {
        setInputDisabled(false);
      } else {
        setInputDisabled(true);
        // Toast.show('Please correct', Toast.LONG);
      }
    } else if (userAnswer) {
      if (
        (userAnswer.answer === primaryQuestionOptions.option_a &&
          currentUserAnswer?.answer !== primaryQuestionOptions.option_b) ||
        (userAnswer.answer === primaryQuestionOptions.option_b &&
          currentUserAnswer?.answer !== primaryQuestionOptions.option_a)
      ) {
        setInputDisabled(true);
        // Toast.show('Please Join another ring.', Toast.LONG);
      } else {
        setInputDisabled(false);
      }
    }
  }, [repl, primaryQuestionAnswers, primaryQuestionOptions, user.id]);

  useEffect(() => {
    const handleNewReply = async (reply: any) => {
      try {
        const {data} = await client.query({
          query: GET_COMMENT_REPLIES_BY_REPLY_ID,
          variables: {
            replyId: reply.id,
          },
        });
        if (data && data.getCommentRepliesByReplyId) {
          const newReply = data?.getCommentRepliesByReplyId;
          setRepl((prevReplies: any) => [...prevReplies, ...newReply]);
        }
      } catch (error) {
        if (error instanceof ApolloError) {
          Toast.show(error.message, Toast.LONG);
        } else {
          Toast.show('Error:>', Toast.LONG);
        }
      }
    };

    // Subscribe to socket events
    SocketService.socket.on('newReply', handleNewReply);

    // Clean up event listeners on component unmount
    return () => {
      SocketService.socket.off('newReply', handleNewReply);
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
  return (
    <View style={styles.repliesContainer}>
      <FlatList
        data={repl}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({item}) => (
          <View
            style={[
              styles.replyBox,
              {
                backgroundColor: getCommentStyle(item.user_id).backgroundColor,
                alignSelf: getCommentStyle(item.user_id).alignSelf as
                  | 'flex-start'
                  | 'flex-end',
              },
            ]}>
            <Text style={styles.replyText}>{item.reply_comment}</Text>
            <Text style={styles.replyAuthor}>{getUserName(item.user_id)}</Text>
          </View>
        )}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Write a reply"
          value={newReply}
          onChangeText={setNewReply}
          onSubmitEditing={handleAddReply}
          editable={!inputDisabled}
        />
        <IconButton
          icon="send"
          size={24}
          iconColor={theme.colors.primaryBlue}
          onPress={handleAddReply}
          disabled={inputDisabled}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  repliesContainer: {
    flex: 1,
    // backgroundColor: '#F9F9F9',
    backgroundColor: 'aliceblue',
    padding: 16,
    borderColor: 'black',
    borderWidth: 1,
    borderRadius: 10,
    elevation: 4,
    marginVertical: 10,
  },
  replyBox: {
    borderRadius: 10,
    padding: 16,
    width: '70%',
    marginBottom: 16,
  },
  replyText: {
    fontSize: 16,
  },
  replyAuthor: {
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 5,
    paddingHorizontal: 10,
  },
});
export default RepliesComponent;
