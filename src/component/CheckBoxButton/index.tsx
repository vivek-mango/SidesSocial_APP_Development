import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import { CheckBox } from '@rneui/themed';

const CheckBoxButton = ({options, selectedOptions, onSelectOptions}: any) => {
  const handleToggleOption = (optionValue: any) => {
    if (selectedOptions.includes(optionValue)) {
      onSelectOptions(
        selectedOptions.filter((option: any) => option !== optionValue),
      );
    } else {
      onSelectOptions([...selectedOptions, optionValue]);
    }
  };

  return (
    <View style={{}}>
      {options.map(
        (option: {
          value: React.Key | null | undefined;
          label:
            | string
            | number
            | boolean
            | React.ReactElement<any, string | React.JSXElementConstructor<any>>
            | Iterable<React.ReactNode>
            | React.ReactPortal
            | null
            | undefined;
        }) => (
          <View key={option.value} style={styles.optionContainer}>
            <CheckBox
              checked={ selectedOptions.includes(option.value) }
                onPress={() => handleToggleOption(option.value)}
              // status={
              //   selectedOptions.includes(option.value) ? 'checked' : 'unchecked'
              // }
              // onPress={() => handleToggleOption(option.value)}
            />
            <Text style={styles.optionLabel}>{option.label}</Text>
          </View>
        ),
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  optionLabel: {
    width: '80%',
    marginLeft: 10,
    fontSize: 16,
    fontFamily: 'Roboto',
  },
});

export default CheckBoxButton;
