import {gql} from '@apollo/client';

export const GET_USER_DETAILS_BY_TOKEN = gql`
  query Query($loginToken: String!) {
    getUserDetailsByToken(login_token: $loginToken)
  }
`;

export const GET_SURVEYS = gql`
  query GetSurveys(
    $page: Int!
    $limit: Int!
    $search: String
    $sortBy: String
    $sortOrder: String
    $filterBy: String
    $filterValue: String
  ) {
    getSurveys(
      page: $page
      limit: $limit
      search: $search
      sortBy: $sortBy
      sortOrder: $sortOrder
      filterBy: $filterBy
      filterValue: $filterValue
    ) {
      totalCount
      totalPages
      currentPage
      data
    }
  }
`;

export const GET_ALL_SURVEY = gql`
  query GetAllSurveys(
    $page: Int!
    $limit: Int!
    $search: String
    $sortBy: String
    $sortOrder: String
    $filterBy: String
    $filterValue: String
  ) {
    getAllSurveys(
      page: $page
      limit: $limit
      search: $search
      sortBy: $sortBy
      sortOrder: $sortOrder
      filterBy: $filterBy
      filterValue: $filterValue
    ) {
      id
      name
      status
      image_url
      created_by
      created_at
      video_url
    }
  }
`;

export const GET_SURVEY_DETAILS_BY_ID = gql`
  query Query($getSurveyDetailsById: Int!) {
    getSurveyDetailsById(id: $getSurveyDetailsById)
  }
`;

export const GET_SURVEY_QUESTION_DETAILS_BY_ID = gql`
  query GetSurveyQuestionDetailsById($getSurveyQuestionDetailsByIdId: Int!) {
    getSurveyQuestionDetailsById(id: $getSurveyQuestionDetailsByIdId) {
      id
      survey_id
      question
      options
      option_type
      option_range {
        min
        max
      }
      is_primary
      is_primary_a
      is_primary_b
      created_by
      created_at
    }
  }
`;

export const GET_SURVEY_COMMENTS_BY_SURVEY_ID = gql`
  query GetSurveyCommentsBySurveyID(
    $surveyId: Int!
    $page: Int!
    $limit: Int!
  ) {
    getSurveyCommentsBySurveyID(
      surveyId: $surveyId
      page: $page
      limit: $limit
    ) {
      surveyComments {
        comment
        created_at
        dislikes
        id
        likes
        survey_id
        updated_at
        user_id
      }
      totalCount
      totalPages
      currentPage
      primaryQuestion {
        question
        options
      }
      primaryQuestionAnswers {
        user_id
        question_id
        answer
        user {
          first_name
          last_name
        }
      }
    }
  }
`;

export const GET_SURVEY_COMMENTS_BY_COMMENT_ID = gql`
  query GetSurveyCommentByCommentId($commentId: Int!, $surveyId: Int!) {
    getSurveyCommentByCommentId(commentId: $commentId, surveyId: $surveyId) {
      surveyComments {
        comment
        created_at
        dislikes
        id
        likes
        survey_id
        updated_at
        user_id
      }
      primaryQuestion {
        id
        question
        options
      }
      primaryQuestionAnswers {
        user_id
        question_id
        answer
        user {
          first_name
          last_name
        }
      }
    }
  }
`;

export const GET_COMMENT_REPLIES_BY_COMMENT_ID = gql`
  query GetCommentRepliesByCommentId($commentId: Int!) {
    getCommentRepliesByCommentId(commentId: $commentId) {
      id
      comment_id
      user_id
      reply_comment
      created_at
      updated_at
    }
  }
`;

export const GET_COMMENT_REPLIES_BY_REPLY_ID = gql`
  query GetCommentRepliesByReplyId($replyId: Int!) {
    getCommentRepliesByReplyId(replyId: $replyId) {
      id
      comment_id
      user_id
      reply_comment
      created_at
      updated_at
    }
  }
`;
