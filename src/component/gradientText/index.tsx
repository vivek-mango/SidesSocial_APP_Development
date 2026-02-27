import React, {useContext} from 'react';
import Svg, {Defs, LinearGradient, Stop, Text} from 'react-native-svg';
import {ThemeContext} from '../../context/themeContext';

interface GradientTextProps {
  children: string;
  fontSize?: number;
  fontWeight?: string;
  fontFamily?: string;
}

const GradientText = ({
  children,
  fontSize,
  fontWeight,
  fontFamily,
}: GradientTextProps) => {
  const {theme} = useContext(ThemeContext);
  return (
    <Svg height="60" width="200">
      <Defs>
        <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={theme.colors.primaryBlue} />
          <Stop offset="100%" stopColor={theme.colors.primaryOrange} />
        </LinearGradient>
      </Defs>
      <Text
        fill="url(#grad)"
        x="45"
        y="45"
        fontSize={fontSize}
        fontWeight={fontWeight}
        fontFamily={fontFamily}>
        {children}
      </Text>
    </Svg>
  );
};

export default GradientText;
