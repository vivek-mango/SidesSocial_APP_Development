import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  TextInput,
} from 'react-native';
import RadioButtonGroup from '../../component/RadioButton';
import * as Progress from 'react-native-progress';
import client from '../../auth/apollo';
import {GET_SURVEY_DETAILS_BY_ID} from '../../auth/graphqlQuery';
import CheckBoxButton from '../../component/CheckBoxButton';
import RadioWithRankComponent from '../../component/RadioWithRankComponent';
import {SAVE_SURVEY_QUESTION_ANSWER} from '../../auth/graphqlMutation';
import Toast from 'react-native-simple-toast';
import {UserContext} from '../../context/userContext';
import {ApolloError} from '@apollo/client';
import {ThemeContext} from '../../context/themeContext';
import { Icon } from 'react-native-paper';

interface SurveyQuestionType {
  navigation: any;
  route: any;
}

const SurveyQuestionScreen = ({navigation, route}: SurveyQuestionType) => {
  const {theme} = useContext(ThemeContext);
  const {survey_id} = route.params;
  const {user} = useContext(UserContext);
  const [currentStep, setCurrentStep] = useState(1);
  const [surveyQuestionData, setSurveyQuestionData] = useState<any[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState(null);
  const [answers, setAnswers] = useState<
    {question_id: string; answer: string}[]
  >([]);
  const [optionA, setOptionA] = useState<string>('');
  const [optionB, setOptionB] = useState<string>('');
  const [showButtons, setShowButtons] = useState(false);

  useEffect(() => {
    fetchSurveyDetailsById();
  }, []);

  const fetchSurveyDetailsById = async () => {
    try {
      const {data} = await client.query({
        query: GET_SURVEY_DETAILS_BY_ID,
        variables: {
          getSurveyDetailsById: survey_id,
        },
        fetchPolicy: 'network-only',
      });
      const parsedData = JSON.parse(data.getSurveyDetailsById);
      setVideoUrl(parsedData.video_url);

      const primaryQuestion = parsedData.survey_questions.find(
        (question: any) => question.is_primary,
      );
      const primaryAQuestions = parsedData.survey_questions.filter(
        (question: any) => question.is_primary_a,
      );

      const primaryBQuestions = parsedData.survey_questions.filter(
        (question: any) => question.is_primary_b,
      );
      const nonPrimaryQuestions = parsedData.survey_questions.filter(
        (question: any) =>
          !question.is_primary &&
          !question.is_primary_a &&
          !question.is_primary_b,
      );
      const options = JSON.parse(primaryQuestion.options);
      setOptionA(options.option_a);
      setOptionB(options.option_b);

      setSurveyQuestionData([
        primaryQuestion,
        ...primaryAQuestions,
        ...primaryBQuestions,
        ...nonPrimaryQuestions,
      ]);
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('error', Toast.LONG);
      }
    }
  };

  const handleNext = () => {
    if (currentStep < surveyQuestionData.length) {
      if (currentStep === 1 && selectedOption) {
        let additionalQuestions: any[];
        if (selectedOption === optionA) {
          additionalQuestions = surveyQuestionData.filter(
            (question: any) => question.is_primary_a,
          );
        } else if (selectedOption === optionB) {
          additionalQuestions = surveyQuestionData.filter(
            (question: any) => question.is_primary_b,
          );
        }

        setSurveyQuestionData(prevData => [
          ...prevData.slice(0, 1),
          ...additionalQuestions,
          ...prevData.filter(
            (question: any) =>
              !question.is_primary &&
              !question.is_primary_a &&
              !question.is_primary_b,
          ),
        ]);
      }
      setCurrentStep(currentStep + 1);
      setSelectedOption(null);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    answers.forEach(answerData => {
      saveSurveyQuestionAnswer(answerData);
    });
    Toast.show('Survey submitted successfully!', Toast.LONG);
    setShowButtons(true);
  };

  const saveSurveyQuestionAnswer = async (answerData: {
    question_id: string;
    answer: string;
  }) => {
    try {
      const {data} = await client.mutate({
        mutation: SAVE_SURVEY_QUESTION_ANSWER,
        variables: {
          surveyQuestionAnswerData: {
            ...answerData,
            user_id: user.id,
            survey_id: survey_id,
          },
        },
      });
    } catch (error) {
      if (error instanceof ApolloError) {
        Toast.show(error.message, Toast.LONG);
      } else {
        Toast.show('error', Toast.LONG);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderProgressBar = () => {
    const progress = currentStep / surveyQuestionData.length;
    return (
      <View style={styles.progressBarContainer}>
       
          <Progress.Bar
            width={null}
            height={10}
            borderRadius={8}
            indeterminate={false}
            progress={progress}
            color={theme.colors.primaryBlue}
          />
    
      </View>
    );
  };

  const renderQuestion = () => {
    if (surveyQuestionData.length === 0) return null;

    const question = surveyQuestionData[currentStep - 1];
    let options = [];

    if (
      question.option_type === 'checkbox' ||
      question.option_type === 'radiobutton'
    ) {
      options = question.options.split(';').map((option: string) => ({
        label: option.trim(),
        value: option.trim(),
      }));
    } else if (question.option_type === 'radio_with_rank') {
      options = question.options
        .split(';')
        .map((option: string) => option.trim());
    } else if (question.is_primary) {
      const parsedOptions = JSON.parse(question.options);
      options = Array.from(
        Object.values(parsedOptions) as string[],
        (option: string) => ({
          label: option,
          value: option,
        }),
      );
    }

    // Find the previously selected answer for the current question
    const previouslySelectedAnswer = answers.find(
      ans => ans.question_id === question.id,
    )?.answer;

    return (
      <View style={styles.questionContainer}>
        <Text
          style={
            styles.questionText
          }>{`Step ${currentStep}/${surveyQuestionData.length}`}</Text>
        <Text style={styles.questionText}>{question.question}</Text>
        {/* Render different components based on question type */}
        {question.option_type === 'radiobutton' && (
          <RadioButtonGroup
            options={options}
            selectedOption={selectedOption || previouslySelectedAnswer} // Select previously selected answer if any
            onSelectOption={(option: any) => {
              setSelectedOption(option);
              setAnswers(prevAnswers => [
                ...prevAnswers.filter(ans => ans.question_id !== question.id),
                {
                  question_id: question.id,
                  answer: option,
                },
              ]);
            }}
          />
        )}
        {question.option_type === 'checkbox' && (
          <CheckBoxButton
            options={options}
            selectedOptions={(selectedOption
              ? selectedOption.split(';')
              : []
            ).concat(
              previouslySelectedAnswer
                ? previouslySelectedAnswer.split(';')
                : [],
            )}
            onSelectOptions={(selected: any[]) => {
              setSelectedOption(selected.join(';'));
              setAnswers(prevAnswers => [
                ...prevAnswers.filter(ans => ans.question_id !== question.id),
                {
                  question_id: question.id,
                  answer: selected.join(';'),
                },
              ]);
            }}
          />
        )}
        {question.option_type === null && (
          <RadioButtonGroup
            options={options}
            selectedOption={selectedOption || previouslySelectedAnswer} // Select previously selected answer if any
            onSelectOption={(option: any) => {
              setSelectedOption(option);
              setAnswers(prevAnswers => [
                ...prevAnswers.filter(ans => ans.question_id !== question.id),
                {
                  question_id: question.id,
                  answer: option,
                },
              ]);
            }}
          />
        )}
        {question.option_type === 'radio_with_rank' && (
          <RadioWithRankComponent
            options={options}
            selectedOption={selectedOption || previouslySelectedAnswer} // Select previously selected answer if any
            onSelectOption={(option: any) => {
              setSelectedOption(option);
              setAnswers(prevAnswers => [
                ...prevAnswers.filter(ans => ans.question_id !== question.id),
                {
                  question_id: question.id,
                  answer: option,
                },
              ]);
            }}
            minRank={question.option_range.min}
            maxRank={question.option_range.max}
          />
        )}
        {question.option_type === 'text' && (
          <View
            style={{
              borderBottomColor: theme.colors.black,
              borderBottomWidth: 1,
            }}>
            <TextInput
              editable
              multiline
              numberOfLines={2}
              maxLength={30}
              style={{padding: 10}}
              value={previouslySelectedAnswer || ''}
              onChangeText={text => {
                setAnswers(prevAnswers => [
                  ...prevAnswers.filter(ans => ans.question_id !== question.id),
                  {
                    question_id: question.id,
                    answer: text,
                  },
                ]);
              }}
              placeholder="Type your answer here"
            />
          </View>
        )}
      </View>
    );
  };

  const renderButtons = () => {
    if (showButtons) {
      return (
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: theme.colors.primaryBlue}]}
            onPress={() =>
              navigation.navigate('VideoScreen', {
                surveyId: survey_id,
                videoUrl: videoUrl,
              })
            }>
            <Text style={[styles.buttonText, {color: theme.colors.white}]}>
              Watch Video
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: theme.colors.primaryBlue}]}
            onPress={() =>
              navigation.navigate('CommentScreen', {survey_id: survey_id})
            }>
            <Text style={[styles.buttonText, {color: theme.colors.white}]}>
              Join the conversation
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: theme.colors.primaryBlue}]}
            onPress={() => navigation.navigate('LandingScreen')}>
            <Text style={[styles.buttonText, {color: theme.colors.white}]}>
              Back to home
            </Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.navigationContainer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={[
              styles.nextButton,
              {backgroundColor: theme.colors.primaryBlue},
            ]}
            onPress={handlePrevious}>
            <Text style={[styles.nextButtonText, {color: theme.colors.white}]}>
              Previous
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.nextButton,
            {backgroundColor: theme.colors.primaryBlue},
          ]}
          onPress={handleNext}>
          <Text style={[styles.nextButtonText, {color: theme.colors.white}]}>
            {currentStep === surveyQuestionData.length ? 'Submit' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.colors.primaryBlue}]}>
      <View
        style={[styles.innerContainer, {backgroundColor: theme.colors.white}]}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.navigate('LandingScreen')}>
          <Text
            style={[
              styles.cancelButtonText,
              {color: theme.colors.primaryBlue},
            ]}>
            Cancel
          </Text>
        </TouchableOpacity>
        {renderProgressBar()}
        {renderQuestion()}
        {renderButtons()}
      </View>

    
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
   
    padding: 30,
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  progressBarContainer: {
    marginVertical: 24,
  },
  customProgressBar: {
    height: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  customProgress: {
    // height: '100%',
  },
  questionContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    alignSelf: 'flex-end',
  },
  cancelButtonText: {
    fontSize: 16,
  },
  nextButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    fontSize: 16,
  },

  buttonsContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  button: {
    marginBottom: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default SurveyQuestionScreen;
