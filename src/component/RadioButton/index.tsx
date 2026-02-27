import React, {useContext} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import { CheckBox } from '@rneui/themed';
import {ThemeContext} from '../../context/themeContext';

const RadioButtonGroup = ({options, selectedOption, onSelectOption}: any) => {
  const {theme} = useContext(ThemeContext);
  return (
    <View style={styles.container}>
      {options.map((option: any, index: any) => (
        <View key={index} style={styles.radioButtonContainer}>
          <CheckBox
            // value={option.value}
            // status={selectedOption === option.value ? 'checked' : 'unchecked'}
            // onPress={() => onSelectOption(option.value)}
            // color={theme.colors.primaryBlue}
            checked={ selectedOption === option.value }
            onPress={ () => onSelectOption(option.value) } 
            checkedIcon="dot-circle-o"
            uncheckedIcon="circle-o"
          />
          <Text style={styles.radioButtonLabel}>{option.label}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radioButtonLabel: {
    fontFamily: 'Roboto',
    width:'80%',
    fontSize: 16,
  },
});

export default RadioButtonGroup;
