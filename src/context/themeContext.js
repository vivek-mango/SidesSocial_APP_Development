// ThemeContext.js
import React, {createContext, useState} from 'react';

const ThemeContext = createContext();

const ThemeProvider = ({children}) => {
  const [theme, setTheme] = useState({
    colors: {
      primaryBlue: '#007bff',
      primaryOrange: '#ff7c00',
      background: '#f5f5f5',
      surface: '#ffffff',
      accent: '#03dac4',
      error: '#b00020',
      text: '#D33324',
      white: '#ffffff',
      black: '#000000',
      facebookButtonColor: '#1877F2',
    },
    fonts: {
      regular: 'Roboto-bold',
      medium: 'Roboto-Medium',
      light: 'Roboto-Light',
      thin: 'Roboto-Thin',
    },
    loginScreenText: {
      title: 'SIDES',
      subTitle: 'HAVE REAL CONVERSATION',
    },
    URL: {
      baseUrl: 'https://sidessocial.com/',
    },
  });

  return (
    <ThemeContext.Provider value={{theme, setTheme}}>
      {children}
    </ThemeContext.Provider>
  );
};

export {ThemeProvider, ThemeContext};
