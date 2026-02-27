import {Button} from '@rneui/themed';
import {useContext} from 'react';
import LinearGradient from 'react-native-linear-gradient';
import {ThemeContext} from '../../context/themeContext';
interface ButtonProps {
  onpress: () => void;
  title: string;
  iconName: string;
  iconType: string;
  backgroundColor: string;
  color: string;
  loading?: boolean;
}

const LoginButton = ({
  onpress,
  title,
  iconName,
  iconType,
  backgroundColor,
  color,
  loading,
}: ButtonProps) => {
  const {theme} = useContext(ThemeContext);
  return (
    <>
      <Button
        type="solid"
        size="lg"
        title={title}
        onPress={onpress}
        icon={{
          name: iconName,
          type: iconType,
          size: 20,
          color: color,
        }}
        loading={loading}
        loadingProps={{
          color: theme.colors.blue,
        }}
        iconContainerStyle={{marginRight: 10}}
        titleStyle={{fontWeight: '500', color: color, fontSize: 20}}
        buttonStyle={{
          padding: 10,
          backgroundColor: backgroundColor,
          borderColor: 'transparent',
          borderWidth: 0,
          borderRadius: 10,
        }}
        containerStyle={{
          marginHorizontal: 20,
          marginVertical: 10,
        }}
      />
    </>
  );
};
export default LoginButton;
