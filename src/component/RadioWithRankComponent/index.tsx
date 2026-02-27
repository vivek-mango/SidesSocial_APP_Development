import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {ThemeContext} from '../../context/themeContext';

interface RadioWithRankProps {
  options: string[];
  selectedOption: string | null | undefined;
  onSelectOption: (option: string) => void;
  minRank: number;
  maxRank: number;
}

const RadioWithRankComponent: React.FC<RadioWithRankProps> = ({
  options,
  selectedOption,
  onSelectOption,
  minRank,
  maxRank,
}) => {
  const [selectedRanks, setSelectedRanks] = useState<{
    [key: string]: number | null;
  }>({});
  const {theme} = useContext(ThemeContext);

  const handleSelectOption = (option: string, rank: number) => {
    setSelectedRanks(prevRanks => ({
      ...prevRanks,
      [option]: rank,
    }));
    onSelectOption(option);
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal
        style={styles.container}
        showsHorizontalScrollIndicator={false}>
        <View style={styles.optionsColumn}>
          <Text style={styles.headerText}>Options</Text>
          {options.map((option, index) => (
            <View key={index} style={styles.optionRow}>
              <Text style={styles.optionText}>{option}</Text>
            </View>
          ))}
        </View>
        <ScrollView horizontal style={styles.rankContainer}>
          {[...Array(maxRank - minRank + 1)].map((_, index) => (
            <View key={index} style={styles.rankColumn}>
              <Text style={styles.headerText}>{minRank + index}</Text>
              {options.map((option, optIndex) => (
                <TouchableOpacity
                  key={optIndex}
                  style={[
                    styles.rankButton,
                    selectedRanks[option] === minRank + index &&
                      styles.selectedRankButton,
                  ]}
                  onPress={() => handleSelectOption(option, minRank + index)}>
                  <Text
                    style={[
                      styles.rankText,
                      {color: theme.colors.white},
                    ]}></Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  optionsColumn: {
    justifyContent: 'flex-start',
    marginRight: 10,
  },
  rankContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  rankColumn: {
    alignItems: 'center',
    marginRight: 10,
  },
  headerText: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  rankButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#999',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  selectedRankButton: {
    backgroundColor: '#007bff',
  },
  rankText: {
    color: '#fff',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  optionText: {
    marginRight: 10,
  },
});

export default RadioWithRankComponent;
