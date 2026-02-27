import {gql} from '@apollo/client';

export const USER_LOGIN_WITH_SOCIAL_MEDIA = gql`
  mutation UserLoginWithSocialmedia($userInput: UserInput!) {
    userLoginWithSocialmedia(userInput: $userInput) {
      message
      status
      success
      token
      token_type
      login_with
    }
  }
`;

export const SAVE_SURVEY_QUESTION_ANSWER = gql`
  mutation SaveSurveyQuestionAnswer(
    $surveyQuestionAnswerData: SurveyQuestionAnswerInput!
  ) {
    saveSurveyQuestionAnswer(
      surveyQuestionAnswerData: $surveyQuestionAnswerData
    ) {
      id
      user {
        first_name
        last_name
      }
      user_id
      survey_id
      question_id
      answer
      created_at
    }
  }
`;

export const ADD_COMMENT = gql`
  mutation CreateComment($createSurveyCommentData: CreateSurveyCommentInput!) {
    createComment(createSurveyCommentData: $createSurveyCommentData) {
      id
      comment
      user_id
      survey_id
      created_at
      updated_at
    }
  }
`;

export const CREATE_COMMENT_REPLY = gql`
  mutation CreateCommentReply(
    $createSurveyCommentReplyData: CreateSurveyCommentReplyInput!
  ) {
    createCommentReply(
      createSurveyCommentReplyData: $createSurveyCommentReplyData
    ) {
      id
      comment_id
      user_id
      reply_comment
      created_at
      updated_at
    }
  }
`;
export const ADD_OR_UPDATE_COMMENT_LIKE = gql`
  mutation AddOrUpdateCommentLike(
    $surveyCommentLikesInput: SurveyCommentLikesInput!
  ) {
    addOrUpdateCommentLike(surveyCommentLikesInput: $surveyCommentLikesInput) {
      id
      user_id
      comment_id
      is_like
      created_at
    }
  }
`;
