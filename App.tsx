import React from 'react';
import {ThemeProvider} from './src/context/themeContext';
import {NavigationContainer} from '@react-navigation/native';
import {PaperProvider} from 'react-native-paper';
import Router from './src/router';
import {ApolloProvider} from '@apollo/client';
import client from './src/auth/apollo';
import {UserProvider} from './src/context/userContext';

const App: React.ComponentType<any> = () => {
  return (
    <ThemeProvider>
      <UserProvider>
        <ApolloProvider client={client}>
          <NavigationContainer>
            <PaperProvider>
              <Router />
            </PaperProvider>
          </NavigationContainer>
        </ApolloProvider>
      </UserProvider>
    </ThemeProvider>
  );
};

export default App;
